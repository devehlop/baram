import { and, eq, inArray, isNull, lt, or, sql } from 'drizzle-orm';
import { app } from '../app.js';
import { dayDigests, daySubscriptions, users, visitors, type DayOffReason, type Side } from '../db/schema.js';
import { MAX_ID_BASE } from '../max/ids.js';
import { now } from '../lib/time.js';
import { listRoutes } from './board.js';

/**
 * «Рейсы на день» в чате с ботом: кто на какие маршруты подписан и какие сводки уже присланы.
 * Отправка и правка сообщений — в src/bot/digest.ts.
 */

export interface DayRoute {
  directionId: number;
  fromSide: Side;
}

export interface DigestRow {
  chatId: number;
  day: string;
  messageId: number;
  /** id сообщения в MAX: по нему сводку можно найти и после перезапуска бота. */
  maxMid: string | null;
  lastText: string;
  shownTrips: number[];
  sentAt: Date;
}

const sameRoute = (r: DayRoute) =>
  and(eq(daySubscriptions.directionId, r.directionId), eq(daySubscriptions.fromSide, r.fromSide));

export async function subscribeDay(chatId: number, r: DayRoute): Promise<void> {
  await app.db
    .insert(daySubscriptions)
    .values({ chatId, directionId: r.directionId, fromSide: r.fromSide })
    .onConflictDoUpdate({
      target: [daySubscriptions.chatId, daySubscriptions.directionId, daySubscriptions.fromSide],
      set: { offAt: null, offReason: null },
    });
}

/**
 * Подписать по умолчанию на все маршруты тех, у кого ещё нет ни одной записи о подписке: всех, кто писал боту,
 * или только chatId. Кто уже что-то включал или выключал, у того остаётся его выбор.
 */
export async function subscribeByDefault(chatId?: number): Promise<void> {
  const [seen, registered, known] = await Promise.all([
    app.db.select({ id: visitors.telegramId }).from(visitors).where(chatId ? eq(visitors.telegramId, chatId) : undefined),
    app.db.select({ id: users.telegramId }).from(users).where(chatId ? eq(users.telegramId, chatId) : undefined),
    app.db
      .selectDistinct({ id: daySubscriptions.chatId })
      .from(daySubscriptions)
      .where(chatId ? eq(daySubscriptions.chatId, chatId) : undefined),
  ]);
  const have = new Set(known.map((r) => r.id));
  const fresh = [...new Set([...seen, ...registered].map((r) => r.id))].filter((id) => id > 0 && !have.has(id));
  if (fresh.length === 0) return;
  const routes = await listRoutes();
  const rows = fresh.flatMap((id) => routes.map((r) => ({ chatId: id, directionId: r.directionId, fromSide: r.fromSide })));
  // Порциями: у одного запроса ограничено число параметров.
  for (let i = 0; i < rows.length; i += 1000) {
    await app.db.insert(daySubscriptions).values(rows.slice(i, i + 1000)).onConflictDoNothing();
  }
}

/** Выключить подписку на маршрут, а без маршрута — все подписки чата. */
export async function unsubscribeDay(chatId: number, reason: DayOffReason, r?: DayRoute): Promise<void> {
  await app.db
    .update(daySubscriptions)
    .set({ offAt: now(), offReason: reason })
    .where(and(eq(daySubscriptions.chatId, chatId), isNull(daySubscriptions.offAt), r ? sameRoute(r) : undefined));
}

/** Снова включить всё, что человек сам выключил кнопкой «Не присылать». */
export async function resubscribeDay(chatId: number): Promise<number> {
  const rows = await app.db
    .update(daySubscriptions)
    .set({ offAt: null, offReason: null })
    .where(and(eq(daySubscriptions.chatId, chatId), eq(daySubscriptions.offReason, 'user')))
    .returning({ chatId: daySubscriptions.chatId });
  return rows.length;
}

export async function isSubscribedDay(chatId: number, r: DayRoute): Promise<boolean> {
  const [row] = await app.db
    .select({ chatId: daySubscriptions.chatId })
    .from(daySubscriptions)
    .where(and(eq(daySubscriptions.chatId, chatId), sameRoute(r), isNull(daySubscriptions.offAt)));
  return !!row;
}

/** Действующие подписки: чат → его маршруты. Без chatIds — все чаты. */
export async function activeSubscriptions(chatIds?: number[]): Promise<Map<number, DayRoute[]>> {
  const rows = await app.db
    .select()
    .from(daySubscriptions)
    .where(and(isNull(daySubscriptions.offAt), chatIds ? inArray(daySubscriptions.chatId, chatIds) : undefined));
  const out = new Map<number, DayRoute[]>();
  for (const r of rows) {
    const list = out.get(r.chatId) ?? [];
    list.push({ directionId: r.directionId, fromSide: r.fromSide });
    out.set(r.chatId, list);
  }
  return out;
}

export async function digestsOf(days: string[], chatIds?: number[]): Promise<DigestRow[]> {
  if (days.length === 0) return [];
  return app.db
    .select()
    .from(dayDigests)
    .where(and(inArray(dayDigests.day, days), chatIds ? inArray(dayDigests.chatId, chatIds) : undefined));
}

/** Сводки за прошедшие дни: их сообщения убираем из чата. */
export async function digestsBefore(day: string): Promise<DigestRow[]> {
  return app.db.select().from(dayDigests).where(lt(dayDigests.day, day));
}

export async function saveDigest(row: DigestRow): Promise<void> {
  await app.db
    .insert(dayDigests)
    .values(row)
    .onConflictDoUpdate({
      target: [dayDigests.chatId, dayDigests.day],
      set: { messageId: row.messageId, maxMid: row.maxMid, lastText: row.lastText, shownTrips: row.shownTrips, sentAt: row.sentAt },
    });
}

export async function deleteDigest(chatId: number, day?: string): Promise<void> {
  await app.db.delete(dayDigests).where(and(eq(dayDigests.chatId, chatId), day ? eq(dayDigests.day, day) : undefined));
}

/**
 * Сводка, которой принадлежит сообщение: по нему кнопка «Не присылать» понимает, что правит.
 * В MAX после перезапуска номер сообщения другой — тогда ищем по mid.
 */
export async function digestByMessage(chatId: number, messageId: number, maxMid?: string | null): Promise<DigestRow | undefined> {
  const same = maxMid ? or(eq(dayDigests.messageId, messageId), eq(dayDigests.maxMid, maxMid)) : eq(dayDigests.messageId, messageId);
  const [row] = await app.db
    .select()
    .from(dayDigests)
    .where(and(eq(dayDigests.chatId, chatId), same));
  return row;
}

/** Для статистики в админке: сколько чатов подписано сейчас (из них в MAX), сколько отписались сами и заблокировали бота. */
export interface DigestStats {
  active: number;
  activeMax: number;
  offUser: number;
  offBlocked: number;
}

export async function digestStats(): Promise<DigestStats> {
  // Чат считается подписанным, если включён хотя бы один маршрут; отписавшимся — если выключены все.
  const per = app.db
    .select({
      chatId: daySubscriptions.chatId,
      on: sql<number>`count(*) filter (where ${daySubscriptions.offAt} is null)`.as('on'),
      blocked: sql<number>`count(*) filter (where ${daySubscriptions.offReason} = 'blocked')`.as('blocked'),
    })
    .from(daySubscriptions)
    .groupBy(daySubscriptions.chatId)
    .as('per');
  const [row] = await app.db
    .select({
      active: sql<number>`count(*) filter (where ${per.on} > 0)::int`,
      activeMax: sql<number>`count(*) filter (where ${per.on} > 0 and ${per.chatId} >= ${MAX_ID_BASE})::int`,
      offUser: sql<number>`count(*) filter (where ${per.on} = 0 and ${per.blocked} = 0)::int`,
      offBlocked: sql<number>`count(*) filter (where ${per.on} = 0 and ${per.blocked} > 0)::int`,
    })
    .from(per);
  return row ?? { active: 0, activeMax: 0, offUser: 0, offBlocked: 0 };
}
