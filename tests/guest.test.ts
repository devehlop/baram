import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as schema from '../src/db/schema.js';
import { submitRequest } from '../src/bot/actions.js';
import { todayKey } from '../src/lib/time.js';
import { localIdOf } from '../src/max/ids.js';
import { listTripBookings } from '../src/services/bookings.js';
import { listOpenRequestsOn } from '../src/services/requests.js';
import { getDriver } from '../src/services/drivers.js';
import { getUserByTg } from '../src/services/users.js';
import { approvedDriver, dbId, passenger, postTrip, setup, type Harness } from './helpers.js';
import { withMax } from './max-helpers.js';

// Вторник, 10 ноября 2026, 09:00 по Москве.
const NOW = '2026-11-10T06:00:00Z';

let h: Harness;
beforeEach(async () => {
  h = await setup({ now: NOW });
});
afterEach(() => h.close());

describe('рейсы до регистрации', () => {
  it('«Старт» без регистрации показывает рейсы → «Забронировать» → регистрация → бронь именно этого рейса', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await approvedDriver(h, 202, 'Рамиль', '+79170000003', { plate: 'В222ВВ116' });
    await postTrip(201, { time: '10:00' });
    const wanted = await postTrip(202, { time: '15:00' });

    const p = h.user(101, 'Айгуль');
    await p.text('/start');
    expect(await getUserByTg(101)).toBeUndefined();
    expect(p.all()).toContain('Регистрироваться не нужно, пока не решите ехать');
    expect(p.menu()).toEqual(['🚗 Найти поездку', '📦 Посылка', '🔁 Мои поездки', '📋 Доска', '☎️ Помощь', '🚘 Я водитель']);
    const board = p.last();
    expect(board).toContain('Буинск → Казань · Сегодня');
    expect(board).toContain('10:00');
    expect(board).toContain('Рамиль');
    expect(p.buttons()).toEqual(
      expect.arrayContaining(['🚗 Забронировать 10:00 · Ильдар', '🚗 Забронировать 15:00 · Рамиль', 'Казань → Буинск', '🚘 Я водитель']),
    );

    await p.press('Забронировать 15:00');
    // Роль не спрашиваем: человек бронирует — значит, пассажир.
    expect(p.last()).toContain('Чтобы забронировать место');
    expect(p.last()).toContain('согласие на обработку персональных данных');
    await p.press('Согласен');
    expect(p.last()).toContain('Как вас зовут?');
    await p.text('Айгуль');
    await p.contact('+79170000002');
    expect(await getUserByTg(101)).toMatchObject({ name: 'Айгуль', activeRole: 'passenger' });
    expect(p.menu()).toContain('🚗 Найти поездку');
    expect(p.last()).toContain('Откуда вас забрать?');
    expect(p.last()).toContain('15:00');
    await p.press('Буинск');
    await p.text('ул. Ленина, 12');
    await p.press('Казань');
    await p.text('ул. Деловая, 7');
    await p.press('Забронировать');
    expect(p.fresh()).toContain('Заявка на бронь отправлена водителю');
    const [b] = await listTripBookings(wanted.id);
    expect(b).toMatchObject({ status: 'pending', passengerName: 'Айгуль' });
  });

  it('гость видит не больше, чем пост канала: ни заявок, ни телефонов, ни госномеров', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await postTrip(201, { time: '10:00' });
    const a = await passenger(h, 102, 'Ляйсан', '+79170000005');
    await submitRequest({
      userId: await dbId(102),
      directionId: 1,
      fromSide: 'a',
      day: todayKey(),
      timeKind: 'evening',
      passenger: { name: 'Ляйсан Галиева', phone: '+79170000005', type: 'adult' },
      from: { localityId: 1, address: 'ул. Ленина, 12' },
      to: { localityId: 2, address: 'ул. Деловая, 7' },
      seats: 1,
      childSeat: 'none',
      baggage: 'bag',
    });
    // Зарегистрированный видит вкладку заявок, как раньше.
    await a.text('📋 Доска');
    expect(a.buttons()).toContain('🙋 Ищут попутку · 1');

    const p = h.user(101);
    await p.text('/start');
    const seen = p.all();
    expect(seen).toContain('Ильдар');
    expect(seen).not.toContain('Ляйсан');
    expect(seen).not.toContain('А123ВС116');
    expect(seen).not.toContain('917 000-00-01');
    expect(p.buttons().some((x) => x.includes('Ищут попутку'))).toBe(false);
    // Даже старой кнопкой вкладки заявок гость получает только рейсы.
    await p.pressData('b:r:0:' + todayKey());
    expect(p.last()).not.toContain('Ляйсан');
    expect(p.last()).toContain('Водители выложили рейсы');
  });

  it('сегодня рейсов нет, а завтра есть — доска сразу на завтра; день и направление листаются', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await postTrip(201, { dayOffset: 1, time: '07:30' });
    await postTrip(201, { dayOffset: 2, time: '08:00', fromSide: 'b' });
    const p = h.user(101);
    await p.text('/start');
    expect(p.last()).toContain('Буинск → Казань · Завтра');
    expect(p.last()).toContain('07:30');

    await p.press('Казань → Буинск');
    expect(p.last()).toContain('Казань → Буинск');
    await p.press('▶');
    expect(p.last()).toContain('08:00');
    expect(await getUserByTg(101)).toBeUndefined();
  });

  it('рейсов нет — «Оставить заявку» → регистрация → заявка на тот же маршрут и день', async () => {
    const p = h.user(101, 'Айгуль');
    await p.text('/start');
    expect(p.last()).toContain('рейсов пока нет');
    await p.press('Оставить заявку');
    expect(p.last()).toContain('Чтобы оставить заявку');
    await p.press('Согласен');
    await p.text('Айгуль');
    await p.contact('+79170000002');
    expect(p.fresh()).toContain('Продолжаем заявку');
    expect(p.last()).toContain('В какое время?');
    expect(p.last()).toContain('Буинск → Казань');
    await p.press('Вечером');
    await p.press('Буинск');
    await p.text('ул. Ленина, 12');
    await p.press('Казань');
    await p.text('ул. Деловая, 7');
    await p.press('Отправить заявку');
    const list = await listOpenRequestsOn(1, 'a', todayKey());
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ passengerName: 'Айгуль', timeKind: 'evening' });
  });

  it('«Я водитель» с доски — регистрация без вопроса о роли и сразу анкета водителя', async () => {
    const d = h.user(202, 'Рамиль');
    await d.text('/start');
    await d.press('🚘 Я водитель');
    expect(d.last()).toContain('Чтобы выкладывать рейсы');
    await d.press('Согласен');
    await d.text('Рамиль');
    await d.contact('+79170001133');
    expect(await getUserByTg(202)).toMatchObject({ activeRole: 'driver' });
    expect(d.all()).toContain('короткая анкета водителя');
    expect(d.last()).toContain('как в водительских правах');
    expect(await getDriver(await dbId(202))).toBeUndefined(); // анкета ещё не отправлена
  });

  it('метка s_<код> записывается и при регистрации через несколько сообщений', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    const trip = await postTrip(201, { dayOffset: 1, time: '12:00' });
    const p = h.user(101, 'Айгуль');
    await p.text('/start s_qr_avtovokzal');
    await p.text('📋 Доска');
    await p.text('что тут?'); // непонятный текст — снова рейсы
    expect(p.last()).toContain('Доска');
    await p.press('Забронировать 12:00');
    await p.press('Согласен');
    await p.text('Айгуль');
    await p.contact('+79170000002');
    expect((await getUserByTg(101))!.source).toBe('qr_avtovokzal');
    expect(p.last()).toContain('Откуда вас забрать?');
    expect(p.last()).toContain('12:00');
    expect(p.last()).toContain(`${trip.route}`);
  });

  it('гость: старая кнопка и непонятное сообщение показывают рейсы, «Помощь» — без кнопок для зарегистрированных', async () => {
    const p = h.user(101);
    await p.text('/start');
    await p.pressData('p:x:5');
    expect(p.last()).toContain('Доска');
    await p.text('☎️ Помощь');
    expect(p.last()).toContain('Барам');
    expect(p.buttons()).not.toContain('Сохранённые адреса и люди');
    await p.text('/trips');
    expect(p.last()).toContain('Здесь будут ваши брони и заявки');
    expect(await getUserByTg(101)).toBeUndefined();
  });

  it('из Mini App: /start bt_<id> — гостю регистрация и бронь этого рейса, зарегистрированному — сразу бронь', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    const trip = await postTrip(201, { time: '17:00' });
    const g = h.user(101, 'Айгуль');
    await g.text(`/start bt_${trip.id}`);
    expect(g.last()).toContain('Чтобы забронировать место');
    await g.press('Согласен');
    await g.text('Айгуль');
    await g.contact('+79170000002');
    expect(g.last()).toContain('Откуда вас забрать?');
    expect(g.last()).toContain('17:00');

    const p = await passenger(h, 102, 'Булат', '+79170000003');
    await p.text(`/start bt_${trip.id}`);
    expect(p.last()).toContain('Откуда вас забрать?');
  });
});

describe('что видно до брони', () => {
  it('карточка по ссылке: гостю — без багажника и заметки водителя про деревни; после регистрации — с ними', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    const trip = await postTrip(201, { time: '17:30', villages: true });
    await h.db.update(schema.trips).set({ villagesNote: 'звоните 89170000001' }).where(eq(schema.trips.id, trip.id));

    const g = h.user(101);
    await g.text(`/start t_${trip.id}`);
    expect(g.last()).toContain('Рейс по ссылке');
    expect(g.last()).toContain('🏡'); // что заезжает в деревни — видно, как в посте канала
    expect(g.all()).not.toContain('Багажник');
    expect(g.all()).not.toContain('звоните');
    expect(g.all()).not.toContain('917 000-00-01');

    const p = await passenger(h, 102, 'Булат', '+79170000003');
    await p.text(`/start t_${trip.id}`);
    expect(p.last()).toContain('Багажник');
    expect(p.last()).toContain('звоните');
  });
});

describe('гость бросил регистрацию', () => {
  it('на шаге телефона: любое сообщение возвращает меню и рейсы', async () => {
    const p = h.user(101);
    await p.text('/start');
    await p.text('🔁 Мои поездки');
    await p.press('Согласен');
    await p.text('Айгуль');
    expect(p.menu()).toEqual(['📱 Поделиться номером']);
    await p.text('/board'); // команда прерывает регистрацию
    await p.text('а где рейсы?');
    expect(p.menu()).toEqual(['🚗 Найти поездку', '📦 Посылка', '🔁 Мои поездки', '📋 Доска', '☎️ Помощь', '🚘 Я водитель']);
    expect(p.last()).toContain('Доска');
    expect(await getUserByTg(101)).toBeUndefined();
  });
});

describe('зарегистрированные — как раньше', () => {
  it('по «Старт» — то же меню, что и раньше, без доски', async () => {
    const p = await passenger(h, 101, 'Айгуль', '+79170000002');
    await p.text('/start');
    expect(p.last()).toBe('Что нужно сделать?');
    expect(p.menu()).toEqual(['🚗 Найти поездку', '📦 Посылка', '🔁 Мои поездки', '📋 Доска', '☎️ Помощь', '🚘 Я водитель']);
    expect(p.all()).not.toContain('Регистрироваться не нужно');

    const d = await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await d.text('/start');
    expect(d.last()).toBe('Меню водителя. Что нужно сделать?');
    expect(d.menu()).toContain('➕ Выложить рейс');
  });
});

describe('MAX', () => {
  it('«Начать» → рейсы → «Забронировать» → регистрация → бронь этого рейса; ссылки на Telegram-канал нет', async () => {
    const mx = withMax(h);
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    const trip = await postTrip(201, { dayOffset: 1, time: '09:30' });
    const u = mx.user('9123456789012345678', 'Айгуль');
    await u.start();
    expect(u.all()).toContain('попутчики Буинск ⇄ Казань');
    expect(u.all()).not.toContain('t.me/');
    expect(u.last()).toContain('09:30');
    await u.press('🚗 Забронировать 09:30 · Ильдар');
    expect(u.last()).toContain('Чтобы забронировать место');
    await u.press('Согласен');
    await u.text('Айгуль');
    await u.contact('79171234567');
    const id = await localIdOf('9123456789012345678');
    expect(await getUserByTg(id)).toMatchObject({ name: 'Айгуль', activeRole: 'passenger' });
    expect(u.last()).toContain('Откуда вас забрать?');
    await u.press('Буинск');
    await u.text('ул. Ленина, 12');
    await u.press('Казань');
    await u.text('ул. Деловая, 7');
    await u.press('Забронировать');
    const [b] = await listTripBookings(trip.id);
    expect(b).toMatchObject({ status: 'pending', passengerName: 'Айгуль' });
  });
});
