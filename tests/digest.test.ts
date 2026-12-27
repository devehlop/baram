import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cancelTripAction } from '../src/bot/actions.js';
import { runDigests } from '../src/bot/digest.js';
import { dayDigests } from '../src/db/schema.js';
import { digestStats } from '../src/services/digest.js';
import { setRestriction } from '../src/services/users.js';
import { ADMIN_ID, approvedDriver, dbId, passenger, postTrip, setClock, setup, type Harness, type TestUser } from './helpers.js';

// 10:00 по Москве.
const NOW = '2026-11-10T07:00:00Z';
const GUEST = 201;

let h: Harness;
beforeEach(async () => {
  h = await setup({ now: NOW });
  await approvedDriver(h, 301, 'Ильдар', '+79170000301');
  await approvedDriver(h, 302, 'Рустам', '+79170000302');
});
afterEach(() => h.close());

/** Сводки «Рейсы на …» в чате, сверху вниз. */
const digests = (chatId: number) => h.tg.of(chatId).filter((m) => m.text.startsWith('🚗 <b>Рейсы на '));

/** Гость открывает бота: «Рейсы на день» включены ему сразу. */
async function subscribedGuest(): Promise<TestUser> {
  const g = h.user(GUEST, 'Гость');
  await g.text('/start');
  return g;
}

describe('рейсы на день в чате', () => {
  it('гостю рейсы включены без кнопок и регистрации; первый рейс дня приходит со звуком', async () => {
    const g = await subscribedGuest();
    expect(g.buttons()).toContain('🔕 Не присылать рейсы на день');
    // Рейсов нет — и сводки нет.
    expect(digests(GUEST)).toHaveLength(0);

    await postTrip(301, { time: '17:00' });
    await runDigests();
    const [d] = digests(GUEST);
    expect(d!.text).toContain('Буинск → Казань');
    expect(d!.text).toContain('17:00');
    expect(d!.text).toContain('Ильдар');
    expect(d!.silent).toBe(false);
    expect(d!.inline.flat().map((b) => b.text)).toEqual(['🚗 17:00 · Ильдар · забронировать', '🔕 Не присылать']);

    // Повторный проход без изменений ничего не шлёт и не правит.
    const seq = h.tg.seq;
    await runDigests();
    expect(h.tg.seq).toBe(seq);

    // Бронь из сводки ведёт гостя в регистрацию.
    await g.press('🚗 17:00 · Ильдар');
    expect(g.last()).not.toContain('Рейсы на ');
  });

  it('снова включил, когда рейсы уже есть, — сводка сразу и без звука', async () => {
    await postTrip(301, { time: '17:00' });
    const g = await subscribedGuest();
    await g.press('🔕 Не присылать рейсы на день');
    await g.press('🔔 Присылать рейсы на день');
    expect(h.tg.answers.some((a) => a.text?.includes('Готово: Буинск → Казань'))).toBe(true);
    const [d] = digests(GUEST);
    expect(d!.text).toContain('Ильдар');
    expect(d!.silent).toBe(true);
  });

  it('новый рейс: сводка без звука опускается вниз чата, старая удаляется; не чаще раза в 30 минут', async () => {
    const g = await subscribedGuest();
    await postTrip(301, { time: '17:00' });
    await runDigests();
    const first = digests(GUEST)[0]!;

    // Человек открыл доску — сводка больше не внизу.
    setClock('2026-11-10T07:05:00Z');
    await g.text('/board');
    // Новый рейс через 5 минут после сводки: пока только правка на месте.
    await postTrip(302, { time: '18:00' });
    await runDigests();
    expect(digests(GUEST)).toHaveLength(1);
    expect(digests(GUEST)[0]!.messageId).toBe(first.messageId);
    expect(digests(GUEST)[0]!.text).toContain('Рустам');

    // Через 30 минут — та же сводка заново внизу чата, без звука.
    setClock('2026-11-10T07:31:00Z');
    await runDigests();
    const all = digests(GUEST);
    expect(all).toHaveLength(1);
    expect(all[0]!.messageId).not.toBe(first.messageId);
    expect(all[0]!.silent).toBe(true);
    expect(h.tg.of(GUEST).at(-1)!.messageId).toBe(all[0]!.messageId);
  });

  it('пока человек что-то делает в боте, сводку под ним не перекладываем', async () => {
    const g = await subscribedGuest();
    await postTrip(301, { time: '17:00' });
    await runDigests();
    const first = digests(GUEST)[0]!;

    setClock('2026-11-10T08:00:00Z');
    await g.text('/board');
    await postTrip(302, { time: '18:00' });
    await runDigests();
    expect(digests(GUEST)[0]!.messageId).toBe(first.messageId);

    // Отошёл — опускаем вниз.
    setClock('2026-11-10T08:10:00Z');
    await runDigests();
    expect(digests(GUEST)[0]!.messageId).not.toBe(first.messageId);
  });

  it('рейс отменили — сводка правится на месте; рейсов не осталось — так и пишет', async () => {
    await subscribedGuest();
    const trip = await postTrip(301, { time: '17:00' });
    await runDigests();
    const first = digests(GUEST)[0]!;

    await cancelTripAction(trip.id, { driverId: await dbId(301) });
    await runDigests();
    const [d] = digests(GUEST);
    expect(d!.messageId).toBe(first.messageId);
    expect(d!.text).toContain('Свободных мест на этот день больше нет');
    expect(d!.text).not.toContain('Ильдар');
  });

  it('рейсы на завтра — с 19:00; ночью новых сводок нет; прошедший день убирается', async () => {
    await subscribedGuest();
    await postTrip(301, { time: '09:00', dayOffset: 1 });
    await runDigests();
    expect(digests(GUEST)).toHaveLength(0);

    // 19:00 — сводка на завтра.
    setClock('2026-11-10T16:00:00Z');
    await runDigests();
    expect(digests(GUEST)).toHaveLength(1);
    expect(digests(GUEST)[0]!.text).toContain('ср, 11 ноября');

    // 23:00 — рейс на послезавтра не в счёт, а новый рейс на завтра лишь правит сводку.
    setClock('2026-11-10T20:00:00Z');
    await postTrip(302, { time: '10:00', dayOffset: 1 });
    await runDigests();
    expect(digests(GUEST)).toHaveLength(1);
    expect(digests(GUEST)[0]!.text).toContain('Рустам');

    // Следующий день, 23:30 — вчерашняя сводка (на 11-е) уже сегодняшняя, а 10-го в базе нет.
    setClock('2026-11-11T20:30:00Z');
    await runDigests();
    const rows = (await h.db.select().from(dayDigests)).filter((r) => r.chatId === GUEST);
    expect(rows.map((r) => r.day)).toEqual(['2026-11-11']);

    // 12-го сводка на 11-е удаляется из чата.
    setClock('2026-11-12T05:00:00Z');
    await runDigests();
    expect(digests(GUEST)).toHaveLength(0);
    expect(await h.db.select().from(dayDigests)).toHaveLength(0);
  });

  it('отключил все — ни следующий проход, ни /start не включают обратно', async () => {
    const g = await subscribedGuest();
    await postTrip(301, { time: '17:00' });
    await runDigests();
    await g.press('🔕 Не присылать');
    await g.text('/start');
    await runDigests();
    expect(digests(GUEST)).toHaveLength(0);
  });

  it('водителю свои рейсы не присылаются, чужие — приходят', async () => {
    await postTrip(301, { time: '17:00' });
    await runDigests();
    expect(digests(301)).toHaveLength(0);
    expect(digests(302)[0]!.text).toContain('Ильдар');
  });

  it('«Не присылать» под сводкой: сообщение остаётся с кнопкой «Присылать снова»', async () => {
    const g = await subscribedGuest();
    await postTrip(301, { time: '17:00' });
    await runDigests();
    await g.press('🔕 Не присылать');
    expect(g.last()).toContain('больше не присылаю');
    expect(digests(GUEST)).toHaveLength(0);
    expect(await digestStats()).toEqual({ active: 2, activeMax: 0, offUser: 1, offBlocked: 0 });

    // Новые рейсы больше не приходят.
    await postTrip(302, { time: '18:00' });
    await runDigests();
    expect(digests(GUEST)).toHaveLength(0);

    await g.press('🔔 Присылать снова');
    expect(g.all()).toContain('снова включены');
    expect(digests(GUEST)).toHaveLength(1);
    expect(digests(GUEST)[0]!.text).toContain('Рустам');
  });

  it('выключил на доске оба направления — сводка убирается из чата', async () => {
    const g = await subscribedGuest();
    await postTrip(301, { time: '17:00' });
    await runDigests();
    expect(digests(GUEST)).toHaveLength(1);
    await g.text('/board');
    await g.press('🔕 Не присылать рейсы на день');
    expect(g.buttons()).toContain('🔔 Присылать рейсы на день');
    await g.press('Казань → Буинск');
    await g.press('🔕 Не присылать рейсы на день');
    expect(digests(GUEST)).toHaveLength(0);
  });

  it('«Все рейсы» открывает доску новым экраном, сводка остаётся', async () => {
    const g = await subscribedGuest();
    // 9 рейсов: кнопок под сводкой — 8, остальное на доске.
    for (let i = 0; i < 9; i++) {
      await approvedDriver(h, 400 + i, `Водитель${i}`, `+7917000040${i}`);
      await postTrip(400 + i, { time: `${11 + i}:00` });
    }
    await runDigests();
    const d = digests(GUEST)[0]!;
    expect(d.inline.flat().filter((b) => b.callback_data?.startsWith('p:bt:'))).toHaveLength(8);
    await g.press('📋 Все рейсы (9)');
    expect(digests(GUEST)[0]!.messageId).toBe(d.messageId);
    expect(g.last()).toContain('Доска');
  });

  it('заблокировал бота — подписка выключается, в статистике видно', async () => {
    await subscribedGuest();
    h.tg.blocked.add(GUEST);
    await postTrip(301, { time: '17:00' });
    await runDigests();
    expect(await digestStats()).toEqual({ active: 2, activeMax: 0, offUser: 0, offBlocked: 1 });

    // Админ видит это в статистике.
    const admin = h.user(ADMIN_ID);
    await admin.text('/admin');
    await admin.press('📊 Статистика');
    expect(admin.last()).toContain('Рейсы на день');
    expect(admin.last()).toContain('заблокировали бота: 1');
  });

  it('заблокированному админом сводки не приходят; зарегистрированный подписан так же', async () => {
    const p = await passenger(h, 101, 'Айгуль', '+79170000101');
    await p.text('/board');
    await setRestriction(await dbId(101), 'blocked', 'спам');
    await postTrip(301, { time: '17:00' });
    await runDigests();
    expect(digests(101)).toHaveLength(0);
  });

  it('подписка во время фонового прохода — одна сводка, а не две', async () => {
    await postTrip(301, { time: '17:00' });
    const g = h.user(GUEST, 'Гость');
    await g.text('/start');
    await g.press('🔕 Не присылать рейсы на день');
    await Promise.all([runDigests(), g.press('🔔 Присылать рейсы на день'), runDigests()]);
    expect(digests(GUEST)).toHaveLength(1);
    expect((await h.db.select().from(dayDigests)).filter((r) => r.chatId === GUEST)).toHaveLength(1);
  });

  it('«Не присылать» во время фонового прохода: сообщение «больше не присылаю» не затирается', async () => {
    const g = await subscribedGuest();
    await postTrip(301, { time: '17:00' });
    await runDigests();
    await postTrip(302, { time: '18:00' });
    await Promise.all([runDigests(), g.press('🔕 Не присылать')]);
    await runDigests();
    expect(digests(GUEST)).toHaveLength(0);
    expect(g.all()).toContain('больше не присылаю');
    expect(g.buttons()).toContain('🔔 Присылать снова');
  });

  it('временный сбой правки — без второй сводки, правка проходит на следующем шаге', async () => {
    await subscribedGuest();
    const trip = await postTrip(301, { time: '17:00' });
    await postTrip(302, { time: '18:00' });
    await runDigests();
    const first = digests(GUEST)[0]!;

    h.tg.fail('editMessageText', 400, 'Bad Request: temporary failure', 1);
    await cancelTripAction(trip.id, { driverId: await dbId(301) });
    await runDigests();
    expect(digests(GUEST)).toHaveLength(1);
    expect(digests(GUEST)[0]!.text).toContain('Ильдар');

    // После паузы (1 минута) правка проходит в том же сообщении.
    setClock('2026-11-10T07:02:00Z');
    await runDigests();
    expect(digests(GUEST)).toHaveLength(1);
    expect(digests(GUEST)[0]!.messageId).toBe(first.messageId);
    expect(digests(GUEST)[0]!.text).not.toContain('Ильдар');
  });

  it('отправка не проходит — повтор не каждые 30 секунд, а с паузой; «чат не найден» — как блокировка', async () => {
    await subscribedGuest();
    await postTrip(301, { time: '17:00' });
    h.tg.fail('sendMessage', 400, 'Bad Request: temporary failure');
    const before = h.tg.calls.get('sendMessage') ?? 0;
    await runDigests();
    setClock('2026-11-10T07:00:30Z');
    await runDigests();
    expect((h.tg.calls.get('sendMessage') ?? 0) - before).toBe(2);
    setClock('2026-11-10T07:01:30Z');
    await runDigests();
    expect((h.tg.calls.get('sendMessage') ?? 0) - before).toBe(4);

    h.tg.fail('sendMessage', 400, 'Bad Request: chat not found');
    setClock('2026-11-10T07:10:00Z');
    await runDigests();
    expect(await digestStats()).toEqual({ active: 1, activeMax: 0, offUser: 0, offBlocked: 2 });
  });

  it('длинный день: текст не длиннее лимита Telegram, остальное — «на доске»', async () => {
    await subscribedGuest();
    for (let i = 0; i < 14; i++) {
      for (const [k, side] of [[0, 'a'], [1, 'b']] as const) {
        const id = 500 + i * 2 + k;
        await approvedDriver(h, id, `Водитель с длинным именем ${id}`, `+79170005${id}`);
        await postTrip(id, { time: `${10 + i}:${k ? '45' : '30'}`, fromSide: side });
      }
    }
    await runDigests();
    const [d] = digests(GUEST);
    expect(d!.text.length).toBeLessThanOrEqual(4096);
    expect(d!.text).toContain('и ещё');
    expect(d!.inline.flat().map((b) => b.text)).toContain('📋 Все рейсы (28)');
  });
});
