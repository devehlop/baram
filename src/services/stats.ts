import { and, eq, gte, notInArray, sql, type SQL } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { app } from '../app.js';
import { bookings, drivers, requests, trips, users, visitors } from '../db/schema.js';
import { now } from '../lib/time.js';
import { subscribeByDefault } from './digest.js';
import { sourceOf, startPayloadOf } from './links.js';

/**
 * Отметить, что человек пишет боту. Первая отметка — это и есть «нажал Старт»:
 * она пишется до регистрации, поэтому видны и те, кто ушёл, не заполнив анкету.
 * Метка источника — с первого касания. Пришёл без метки, а потом по ссылке с меткой — запоминаем её:
 * регистрация бывает через несколько сообщений, и метка должна до неё дожить.
 */
export async function noteVisit(telegramId: number, text?: string): Promise<void> {
  const at = now();
  const payload = startPayloadOf(text);
  const source = payload ? await sourceOf(payload) : null;
  // Обычно человек уже известен: хватает одного запроса.
  const seen = await app.db
    .update(visitors)
    .set(source ? { lastSeenAt: at, source: sql`coalesce(${visitors.source}, ${source})` } : { lastSeenAt: at })
    .where(eq(visitors.telegramId, telegramId))
    .returning({ telegramId: visitors.telegramId });
  if (seen.length) return;
  await app.db
    .insert(visitors)
    .values({ telegramId, source, firstSeenAt: at, lastSeenAt: at })
    .onConflictDoUpdate({ target: visitors.telegramId, set: { lastSeenAt: at } });
  // Новичку «Рейсы на день» включены сразу, выключить можно кнопкой.
  await subscribeByDefault(telegramId);
}

/** Метка источника человека, ещё не прошедшего регистрацию: её запишем в users.source. */
export async function visitorSource(telegramId: number): Promise<string | null> {
  const [row] = await app.db.select({ source: visitors.source }).from(visitors).where(eq(visitors.telegramId, telegramId));
  return row?.source ?? null;
}

/** Человек впервые нажал то, для чего нужна регистрация. Повторные нажатия дату не меняют. */
export async function noteRegStart(telegramId: number): Promise<void> {
  await app.db
    .update(visitors)
    .set({ regStartedAt: sql`coalesce(${visitors.regStartedAt}, ${now().toISOString()}::timestamptz)` })
    .where(eq(visitors.telegramId, telegramId));
}

/**
 * Сколько человек впервые написали боту по каждой метке источника. since — с этой даты.
 * Зарегистрированных считаем по метке регистрации, как в sourceStats, остальных — по метке первого «Старта»:
 * иначе человек, пришедший без метки и зарегистрировавшийся по ссылке друга, попал бы в «Старт» одной метки,
 * а в регистрации — другой.
 */
export async function startsBySource(since?: Date): Promise<Map<string | null, number>> {
  const source = sql<string | null>`case when ${users.id} is null then ${visitors.source} else ${users.source} end`;
  const rows = await app.db
    .select({ source, n: sql<number>`count(*)::int` })
    .from(visitors)
    .leftJoin(users, eq(users.telegramId, visitors.telegramId))
    .where(and(since ? gte(visitors.firstSeenAt, since) : undefined, notAdmin(visitors.telegramId)))
    .groupBy(source);
  return new Map(rows.map((r) => [r.source, r.n]));
}

/** Путь новых людей: впервые пришли за период → что из этого вышло. */
export interface Funnel {
  /** Нажали «Старт» (первое сообщение боту). */
  started: number;
  /**
   * Из них нажали то, для чего нужна регистрация («Забронировать», заявка, посылка, «Я водитель»),
   * то есть дошли до согласия. Зарегистрированные сюда входят всегда — и те, кто успел до этого учёта.
   */
  regStarted: number;
  /** Из них прошли регистрацию. */
  registered: number;
  /** Из них оформили хотя бы одну бронь, которую не отклонили водитель или админ. */
  booked: number;
  /** Из них хотя бы раз доехали. */
  rode: number;
  /** Из них подали анкету водителя. */
  drivers: number;
}

/** Что происходило за период. */
export interface Activity {
  /** Писали боту за период (для «всё время» — все, кто когда-либо писал). */
  active: number;
  /** Зарегистрированы всего, на сегодня, без админов. */
  usersTotal: number;
  /** Водители в работе и ждущие проверки — на сегодня. */
  driversApproved: number;
  driversPending: number;
  /** Анкет водителей подано за период. */
  driverForms: number;
  tripsPosted: number;
  tripsCompleted: number;
  tripsCancelled: number;
  /** Брони через бота и заявки (без «занято по телефону»). */
  bookings: number;
  bookingsCompleted: number;
  /** Пассажиров довезли: сумма мест в завершённых бронях, включая брони по телефону. */
  seatsCompleted: number;
  /** Сумма завершённых поездок, ₽. */
  revenue: number;
  bookingsCancelled: number;
  noShows: number;
  requests: number;
  requestsTaken: number;
}

/**
 * Админов в статистике нет: бот их не отмечает, а зарегистрированных до появления visitors
 * миграция перенесла вместе со всеми — отсекаем их по Telegram ID из настроек.
 */
const notAdmin = (col: AnyPgColumn): SQL | undefined => (app.adminIds.length ? notInArray(col, app.adminIds) : undefined);

/** Событие случилось за период: дата не пустая и не раньше since. */
const within = (col: AnyPgColumn, since?: Date): SQL => (since ? sql`${col} >= ${since.toISOString()}::timestamptz` : sql`${col} is not null`);

export async function funnel(since?: Date): Promise<Funnel> {
  const hasBooking = (extra: SQL) =>
    sql`exists (select 1 from ${bookings} where ${bookings.bookedBy} = ${users.id} and ${bookings.source} <> 'phone' and ${extra})`;
  const [row] = await app.db
    .select({
      started: sql<number>`count(*)::int`,
      regStarted: sql<number>`count(*) filter (where ${visitors.regStartedAt} is not null or ${users.id} is not null)::int`,
      registered: sql<number>`count(${users.id})::int`,
      booked: sql<number>`count(${users.id}) filter (where ${hasBooking(sql`${bookings.status} <> 'declined'`)})::int`,
      rode: sql<number>`count(${users.id}) filter (where ${hasBooking(sql`${bookings.status} = 'completed'`)})::int`,
      drivers: sql<number>`count(${drivers.userId})::int`,
    })
    .from(visitors)
    .leftJoin(users, eq(users.telegramId, visitors.telegramId))
    .leftJoin(drivers, eq(drivers.userId, users.id))
    .where(and(since ? gte(visitors.firstSeenAt, since) : undefined, notAdmin(visitors.telegramId)));
  return row ?? { started: 0, regStarted: 0, registered: 0, booked: 0, rode: 0, drivers: 0 };
}

export async function activity(since?: Date): Promise<Activity> {
  const [[v], [u], [d], [tr], [b], [r]] = await Promise.all([
    app.db
      .select({ active: sql<number>`count(*)::int` })
      .from(visitors)
      .where(and(since ? gte(visitors.lastSeenAt, since) : undefined, notAdmin(visitors.telegramId))),
    app.db
      .select({ usersTotal: sql<number>`count(*)::int` })
      .from(users)
      .where(notAdmin(users.telegramId)),
    app.db
      .select({
        driversApproved: sql<number>`count(*) filter (where ${drivers.status} = 'approved')::int`,
        driversPending: sql<number>`count(*) filter (where ${drivers.status} in ('pending', 'photos_requested'))::int`,
        driverForms: sql<number>`count(*) filter (where ${within(drivers.createdAt, since)})::int`,
      })
      .from(drivers),
    app.db
      .select({
        tripsPosted: sql<number>`count(*) filter (where ${within(trips.createdAt, since)})::int`,
        tripsCompleted: sql<number>`count(*) filter (where ${trips.status} = 'completed' and ${within(trips.completedAt, since)})::int`,
        tripsCancelled: sql<number>`count(*) filter (where ${trips.status} = 'cancelled' and ${within(trips.cancelledAt, since)})::int`,
      })
      .from(trips),
    app.db
      .select({
        bookings: sql<number>`count(*) filter (where ${bookings.source} <> 'phone' and ${within(bookings.createdAt, since)})::int`,
        bookingsCompleted: sql<number>`count(*) filter (where ${bookings.source} <> 'phone' and ${bookings.status} = 'completed' and ${within(bookings.completedAt, since)})::int`,
        seatsCompleted: sql<number>`coalesce(sum(${bookings.seats}) filter (where ${bookings.status} = 'completed' and ${within(bookings.completedAt, since)}), 0)::int`,
        revenue: sql<number>`coalesce(sum(${bookings.price}) filter (where ${bookings.status} = 'completed' and ${within(bookings.completedAt, since)}), 0)::int`,
        bookingsCancelled: sql<number>`count(*) filter (where ${bookings.source} <> 'phone' and ${bookings.status} = 'cancelled' and ${within(bookings.cancelledAt, since)})::int`,
        noShows: sql<number>`count(*) filter (where ${bookings.status} = 'no_show' and ${within(bookings.completedAt, since)})::int`,
      })
      .from(bookings),
    app.db
      .select({
        requests: sql<number>`count(*)::int`,
        requestsTaken: sql<number>`count(*) filter (where ${requests.status} = 'taken')::int`,
      })
      .from(requests)
      .where(since ? gte(requests.createdAt, since) : undefined),
  ]);
  return { ...v!, ...u!, ...d!, ...tr!, ...b!, ...r! };
}
