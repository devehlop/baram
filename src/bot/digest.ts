import { GrammyError, type InlineKeyboard } from 'grammy';
import { and, gte, inArray } from 'drizzle-orm';
import { app } from '../app.js';
import { users, visitors } from '../db/schema.js';
import { t } from '../i18n.js';
import { cut, esc } from '../lib/format.js';
import { addDays, fmtDayKey, fmtTime, minutesOfDay, now, todayKey } from '../lib/time.js';
import { log } from '../logger.js';
import { isMaxId } from '../max/ids.js';
import { entryOf, numOf } from '../max/messages.js';
import { listRoutes, openTrips, type BoardRoute } from '../services/board.js';
import {
  activeSubscriptions,
  deleteDigest,
  digestsBefore,
  digestsOf,
  saveDigest,
  subscribeByDefault,
  unsubscribeDay,
  type DayRoute,
  type DigestRow,
} from '../services/digest.js';
import { loadSettings } from '../services/settings.js';
import type { TripView } from '../services/trips.js';
import { boardTripLine } from './handlers/board.js';
import { deleteMessage, isLastInChat, kb, noteMessage, type Btn } from './tg.js';

/**
 * «Рейсы на день» — сводка в личном чате с ботом. Включена всем, кто писал боту; выключается кнопкой
 * под сводкой или на доске («🔔» / «🔕»).
 * Нужна прежде всего в MAX, где нет канала с рейсами. Устроена как пост канала: одно сообщение на день.
 *
 * Как она живёт:
 * - С digest_hour (по умолчанию 19:00) приходит сводка на завтра — со звуком, это и есть «рассылка».
 *   Сводка на сегодня приходит, когда на сегодня появляется первый рейс. Ночью (22:00–7:00) новых сводок нет.
 * - Места заняли, рейс отменили — сообщение правится на месте, без звука.
 * - Появился новый рейс — сводку присылаем заново без звука, а старую удаляем: так она снова внизу чата
 *   и видна непрочитанной. Не чаще digest_resend_minutes и не когда человек прямо сейчас что-то делает в боте —
 *   тогда пока только правка, а вниз опустим позже.
 * - Прошедшие дни убираем из чата.
 *
 * Фоновая задача сверяет сводки с базой каждые 30 секунд (runDigests), поэтому перезапуск ничего не теряет.
 * Кнопки (handlers/digest.ts) и фоновая задача работают с чатом по очереди (lockChat), чтобы не прислать
 * сводку дважды и не затереть друг другу сообщение.
 */

const QUIET_FROM = 22 * 60;
const QUIET_TO = 7 * 60;
/** Человек нажимал кнопки в последние минуты — сводку под ним не перекладываем, только правим. */
const BUSY_MS = 3 * 60_000;
/** Кнопок рейсов под сводкой не больше: остальное — на доске. */
const MAX_BUTTONS = 8;
/** Строк рейсов на одно направление не больше — как страница доски. */
const LINES_PER_ROUTE = 10;
/** Лимит Telegram — 4096 символов; остальное — запас на заголовки и подписи. */
const TEXT_LIMIT = 3500;

const routeKey = (r: DayRoute, day: string) => `${r.directionId}:${r.fromSide}:${day}`;

interface Digest {
  text: string;
  markup: InlineKeyboard;
  tripIds: number[];
}

/** Рейсы маршрутов на день: один запрос на маршрут и день за весь проход. */
class TripCache {
  private readonly map = new Map<string, Promise<TripView[]>>();
  get(r: DayRoute, day: string): Promise<TripView[]> {
    const key = routeKey(r, day);
    let hit = this.map.get(key);
    if (!hit) {
      hit = openTrips({ ...r, day });
      this.map.set(key, hit);
    }
    return hit;
  }
}

/** Текст и кнопки сводки. tripIds пуст — сводки нет (новую не присылаем, а старую правим на «рейсов больше нет»). */
export async function buildDigest(
  routes: DayRoute[],
  day: string,
  all: BoardRoute[],
  cache = new TripCache(),
  /** id водителя-получателя: свои рейсы ему не присылаем. */
  ownDriverId?: number,
): Promise<Digest> {
  const title = `🚗 <b>${t('digest-title', { day: fmtDayKey(day) })}</b>`;
  const footer = `<i>${t('digest-footer')}</i>`;
  const parts = [title];
  const buttons: Btn[][] = [];
  const tripIds: number[] = [];
  let length = title.length + footer.length;
  let hidden = 0;
  // Порядок маршрутов — как на доске.
  const mine = all.filter((r) => routes.some((x) => x.directionId === r.directionId && x.fromSide === r.fromSide));
  for (const r of mine) {
    const trips = (await cache.get(r, day)).filter((x) => x.driverId !== ownDriverId);
    if (trips.length === 0) continue;
    const head = `<b>${esc(r.label)}</b>`;
    length += head.length + 2;
    const lines: string[] = [];
    for (const x of trips) {
      tripIds.push(x.id);
      const line = boardTripLine(x);
      // Длинный день — не больше страницы доски и не больше лимита Telegram: остальное на доске.
      if (lines.length < LINES_PER_ROUTE && length + line.length + 1 <= TEXT_LIMIT) {
        lines.push(line);
        length += line.length + 1;
        if (buttons.length < MAX_BUTTONS) {
          buttons.push([{ text: cut(`🚗 ${fmtTime(x.departsAt)} · ${x.driver.name} · ${t('digest-book')}`, 60), data: `p:bt:${x.id}` }]);
        }
      }
    }
    const more = trips.length - lines.length;
    hidden += more;
    if (more > 0) lines.push(t('digest-more', { n: more }));
    parts.push(`${head}\n${lines.join('\n')}`);
  }
  const first = all.findIndex((r) => r === mine[0]);
  const board = `dg:all:${Math.max(first, 0)}:${day}`;
  if (tripIds.length === 0) parts.push(t('digest-empty'));
  else if (hidden > 0 || tripIds.length > buttons.length) buttons.push([{ text: t('digest-all', { n: tripIds.length }), data: board }]);
  parts.push(footer);
  buttons.push([{ text: t('digest-off'), data: 'dg:off' }]);
  return { text: parts.join('\n\n'), markup: kb(buttons), tripIds };
}

// ——— Один чат — одно действие за раз ———

const locks = new Map<number, Promise<void>>();
/** Счётчик изменений подписки чата: проход, начатый до нажатия кнопки, перечитывает чат из базы. */
const versions = new Map<number, number>();

/** Выполнить fn, когда с этим чатом никто больше не работает (кнопка или фоновая задача). */
async function lockChat<T>(chatId: number, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(chatId) ?? Promise.resolve();
  let release!: () => void;
  const tail = prev.then(() => new Promise<void>((r) => (release = r)));
  locks.set(chatId, tail);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(chatId) === tail) locks.delete(chatId);
  }
}

/**
 * Изменить подписку чата (кнопкой). Идёт по очереди с фоновой задачей, а та потом перечитает этот чат.
 * Сводку после изменения присылает syncDigestOf.
 */
export async function changeDigest<T>(chatId: number, change: () => Promise<T>): Promise<T> {
  return lockChat(chatId, async () => {
    const res = await change();
    versions.set(chatId, (versions.get(chatId) ?? 0) + 1);
    if (versions.size > 50_000) versions.clear();
    return res;
  });
}

// ——— Сбои: после ошибки чат ждёт, а не дёргается каждые 30 секунд ———

const failures = new Map<number, { n: number; until: number }>();
const MAX_PAUSE_MS = 6 * 3_600_000;

function noteFailure(chatId: number, at: number): void {
  const n = (failures.get(chatId)?.n ?? 0) + 1;
  // 1, 2, 4, 8… минут, но не больше 6 часов.
  failures.set(chatId, { n, until: at + Math.min(2 ** (n - 1) * 60_000, MAX_PAUSE_MS) });
  if (failures.size > 10_000) failures.delete(failures.keys().next().value!);
}

const paused = (chatId: number, at: number) => (failures.get(chatId)?.until ?? 0) > at;

/** Для тестов: забыть сбои и очереди. */
export function clearDigestMemory(): void {
  failures.clear();
  versions.clear();
}

// ——— Отправка, правка, удаление ———

/** Бот в MAX выключен: это не значит, что человек его заблокировал. */
const maxOff = (e: GrammyError) => /MAX is not configured/.test(e.description);

/** Человек остановил бота или его чата больше нет — подписку выключаем. */
function gone(e: unknown): boolean {
  if (!(e instanceof GrammyError) || maxOff(e)) return false;
  return e.error_code === 403 || /chat not found|user is deactivated/i.test(e.description);
}

type SendResult = { num: number; mid: string | null } | 'blocked' | 'error';

async function sendDigest(chatId: number, d: Digest, silent: boolean): Promise<SendResult> {
  try {
    const m = await app.api.sendMessage(chatId, d.text, {
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      reply_markup: d.markup,
      disable_notification: silent || undefined,
    });
    noteMessage(chatId, m.message_id);
    // В MAX запоминаем и mid: номер сообщения живёт только до перезапуска бота.
    return { num: m.message_id, mid: isMaxId(chatId) ? (entryOf(m.message_id)?.mid ?? null) : null };
  } catch (e) {
    if (gone(e)) return 'blocked';
    log.warn({ err: e, chatId }, 'Не удалось отправить «Рейсы на день»');
    return 'error';
  }
}

/** Номер сообщения сводки сейчас. В MAX после перезапуска старого номера нет — восстанавливаем по mid. */
function liveNum(chatId: number, row: DigestRow): number {
  if (row.maxMid && isMaxId(chatId) && !entryOf(row.messageId)) row.messageId = numOf(row.maxMid, false);
  return row.messageId;
}

/** 'gone' — сообщения нет (удалено, слишком старое) или человек остановил бота; 'error' — сбой, попробуем позже. */
async function editDigest(chatId: number, row: DigestRow, d: Digest): Promise<'ok' | 'gone' | 'error'> {
  try {
    await app.api.editMessageText(chatId, liveNum(chatId, row), d.text, {
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      reply_markup: d.markup,
    });
    return 'ok';
  } catch (e) {
    if (e instanceof GrammyError && /message is not modified/i.test(e.description)) return 'ok';
    if (e instanceof GrammyError && !maxOff(e) && (e.error_code === 403 || /message to edit not found|message can't be edited|message_id_invalid/i.test(e.description))) {
      return 'gone';
    }
    log.warn({ err: e, chatId }, 'Не удалось изменить «Рейсы на день»');
    return 'error';
  }
}

async function dropDigest(chatId: number, row: DigestRow): Promise<void> {
  await deleteMessage(chatId, liveNum(chatId, row));
}

// ——— Сверка ———

interface Pass {
  at: Date;
  minutes: number;
  resendMs: number;
  all: BoardRoute[];
  cache: TripCache;
  /** Кто нажимал кнопки только что. */
  busy: Set<number>;
  /** Человек только что подписался: сводку присылаем сразу и без звука, даже ночью. */
  now: boolean;
  days: string[];
  /** id в базе по id чата — для зарегистрированных, заполняет loadChats. */
  userIds: Map<number, number>;
}

const quiet = (minutes: number) => minutes >= QUIET_FROM || minutes < QUIET_TO;

type DayResult = 'blocked' | 'error' | void;

/** Записать только что присланную сводку. */
async function saveSent(p: Pass, chatId: number, day: string, d: Digest, sent: { num: number; mid: string | null }): Promise<void> {
  await saveDigest({ chatId, day, messageId: sent.num, maxMid: sent.mid, lastText: d.text, shownTrips: d.tripIds, sentAt: p.at });
}

/** Привести сводку чата на один день в соответствие с рейсами. */
async function syncDay(p: Pass, chatId: number, routes: DayRoute[], day: string, row: DigestRow | undefined): Promise<DayResult> {
  const d = await buildDigest(routes, day, p.all, p.cache, p.userIds.get(chatId));
  if (!row) {
    // Новая сводка — только если есть рейсы и не ночь. Со звуком: это новость дня.
    if (d.tripIds.length === 0 || (quiet(p.minutes) && !p.now)) return;
    const sent = await sendDigest(chatId, d, p.now);
    if (typeof sent === 'string') return sent;
    await saveSent(p, chatId, day, d, sent);
    return;
  }

  const fresh = d.tripIds.some((id) => !row.shownTrips.includes(id));
  const lower =
    fresh &&
    !quiet(p.minutes) &&
    !p.busy.has(chatId) &&
    p.at.getTime() - row.sentAt.getTime() >= p.resendMs &&
    !isLastInChat(chatId, row.messageId);
  if (lower) {
    const sent = await sendDigest(chatId, d, true);
    if (typeof sent === 'string') return sent;
    await dropDigest(chatId, row);
    await saveSent(p, chatId, day, d, sent);
    return;
  }
  if (d.text === row.lastText) return;
  const res = await editDigest(chatId, row, d);
  if (res === 'error') return 'error';
  if (res === 'ok') {
    // Сводка и так внизу — новые рейсы в ней уже видны, вниз её опускать не нужно.
    const shown = isLastInChat(chatId, row.messageId) ? d.tripIds : row.shownTrips;
    await saveDigest({ ...row, lastText: d.text, shownTrips: shown });
    return;
  }
  // Сообщения больше нет (человек его удалил) — присылаем заново, без звука.
  if (d.tripIds.length === 0) return deleteDigest(chatId, day);
  const sent = await sendDigest(chatId, d, true);
  if (typeof sent === 'string') return sent;
  await saveSent(p, chatId, day, d, sent);
}

/** Сводки одного чата на все живые дни. Вызывается под lockChat. */
async function syncChat(p: Pass, chatId: number, routes: DayRoute[], rows: DigestRow[]): Promise<void> {
  if (routes.length === 0) {
    // Подписки больше нет — её сводки убираем, чтобы в чате не висели устаревшие рейсы.
    for (const r of rows) await dropDigest(chatId, r);
    await deleteDigest(chatId);
    return;
  }
  const at = p.at.getTime();
  if (paused(chatId, at)) return;
  for (const day of p.days) {
    const res = await syncDay(p, chatId, routes, day, rows.find((r) => r.day === day));
    if (res === 'blocked') {
      await unsubscribeDay(chatId, 'blocked');
      await deleteDigest(chatId);
      failures.delete(chatId);
      return;
    }
    if (res === 'error') {
      noteFailure(chatId, at);
      return;
    }
  }
  failures.delete(chatId);
}

/** Дни, на которые сейчас живут сводки: сегодня, а с digest_hour — и завтра. */
function activeDays(minutes: number, digestHour: number): string[] {
  const today = todayKey();
  return minutes >= digestHour * 60 ? [today, addDays(today, 1)] : [today];
}

async function newPass(chatIds?: number[]): Promise<Pass> {
  const s = await loadSettings();
  const at = now();
  const minutes = minutesOfDay(at);
  const busy = new Set<number>();
  const rows = await app.db
    .select({ id: visitors.telegramId })
    .from(visitors)
    .where(and(gte(visitors.lastSeenAt, new Date(at.getTime() - BUSY_MS)), chatIds ? inArray(visitors.telegramId, chatIds) : undefined));
  for (const r of rows) busy.add(r.id);
  return {
    at,
    minutes,
    resendMs: s.digest_resend_minutes * 60_000,
    all: await listRoutes(),
    cache: new TripCache(),
    busy,
    now: false,
    days: activeDays(minutes, s.digest_hour),
    userIds: new Map(),
  };
}

/** Подписки и сводки чатов из базы. Заблокированным админом подписок как будто нет. */
async function loadChats({ days, userIds }: Pass, chatIds?: number[]) {
  const subs = await activeSubscriptions(chatIds);
  const byChat = new Map<number, DigestRow[]>();
  for (const r of await digestsOf(days, chatIds)) byChat.set(r.chatId, [...(byChat.get(r.chatId) ?? []), r]);
  const ids = [...new Set([...subs.keys(), ...byChat.keys()])];
  if (ids.length) {
    const found = await app.db
      .select({ id: users.telegramId, userId: users.id, r: users.restriction })
      .from(users)
      .where(inArray(users.telegramId, ids));
    for (const u of found) {
      userIds.set(u.id, u.userId);
      if (u.r === 'blocked') subs.delete(u.id);
    }
  }
  return { ids, subs, byChat };
}

/** Чат из MAX, а бот в MAX сейчас выключен: такой чат не трогаем вовсе, подписка ждёт. */
const unreachable = (chatId: number) => isMaxId(chatId) && !app.max;

/** Фоновая задача: убрать сводки прошедших дней и сверить остальные с рейсами. */
export async function runDigests(): Promise<void> {
  const today = todayKey();
  for (const r of await digestsBefore(today)) {
    if (unreachable(r.chatId)) continue;
    await lockChat(r.chatId, async () => {
      await dropDigest(r.chatId, r);
      await deleteDigest(r.chatId, r.day);
    });
  }

  // Зарегистрированные только через приложение и те, кто писал боту раньше.
  await subscribeByDefault();

  // Что менялось кнопками до этой минуты: если после — чат перечитаем.
  const seen = new Map(versions);
  const p = await newPass();
  const { ids, subs, byChat } = await loadChats(p);
  for (const chatId of ids) {
    if (unreachable(chatId)) continue;
    try {
      await lockChat(chatId, async () => {
        if ((versions.get(chatId) ?? 0) !== (seen.get(chatId) ?? 0)) {
          const fresh = await loadChats(p, [chatId]);
          return syncChat(p, chatId, fresh.subs.get(chatId) ?? [], fresh.byChat.get(chatId) ?? []);
        }
        return syncChat(p, chatId, subs.get(chatId) ?? [], byChat.get(chatId) ?? []);
      });
    } catch (e) {
      log.error({ err: e, chatId }, 'Ошибка «Рейсов на день»');
    }
  }
}

/** Сразу после нажатия кнопки: привести сводки этого человека в порядок, не дожидаясь фоновой задачи. */
export async function syncDigestOf(chatId: number): Promise<void> {
  if (unreachable(chatId)) return;
  await lockChat(chatId, async () => {
    const p = await newPass([chatId]);
    p.busy.clear();
    p.now = true;
    // Человек сам нажал кнопку — прошлый сбой не повод молчать.
    failures.delete(chatId);
    const { subs, byChat } = await loadChats(p, [chatId]);
    await syncChat(p, chatId, subs.get(chatId) ?? [], byChat.get(chatId) ?? []);
  });
}
