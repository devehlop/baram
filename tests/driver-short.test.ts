import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { submitBooking } from '../src/bot/actions.js';
import { getDriver } from '../src/services/drivers.js';
import { listDriverTrips } from '../src/services/trips.js';
import { ADMIN_ID, approvedDriver, dbId, passenger, postTrip, setup, type Harness } from './helpers.js';

const NOW = '2026-11-10T06:00:00Z'; // вт, 10 ноября 2026, 09:00 МСК

let h: Harness;
beforeEach(async () => {
  h = await setup({ now: NOW });
});
afterEach(() => h.close());

/** Водитель прошёл короткую анкету: года, мест, кресла и реквизитов нет. */
describe('водитель с короткой анкетой', () => {
  it('первый рейс: до 6 мест, вопрос про кресло один раз', async () => {
    const d = await approvedDriver(h, 201, 'Ильдар', '+79170000001', { short: true });
    const id = await dbId(201);

    await d.text('➕ Выложить рейс');
    await d.press('Буинск → Казань');
    await d.press('Сегодня');
    await d.press('17:00');
    await d.press('От дома до дома');
    await d.press('Нет');
    expect(d.last()).toContain('Сколько свободных мест?');
    expect(d.buttons()).toContain('6');
    await d.press('5');
    await d.press('Свободен');
    expect(d.last()).toContain('Есть ли в машине детское кресло?');
    await d.press('Да');
    expect((await getDriver(id))!.childSeat).toBe(true);
    expect(d.last()).toContain('Проверьте рейс');
    await d.press('Выложить');
    expect(d.last()).toContain('Рейс выложен');
    const [trip] = await listDriverTrips(id);
    expect(trip).toMatchObject({ seatsTotal: 5 });

    // Второй раз про кресло не спрашиваем.
    await d.text('➕ Выложить рейс');
    await d.press('Новый рейс');
    await d.press('Казань → Буинск');
    await d.press('Завтра');
    await d.press('17:00');
    await d.press('От дома до дома');
    await d.press('Нет');
    await d.press('3');
    await d.press('Свободен');
    expect(d.last()).toContain('Проверьте рейс');
  });

  it('реквизиты спрашиваем, когда пассажиру с багажом нужна предоплата', async () => {
    const d = await approvedDriver(h, 201, 'Ильдар', '+79170000001', { short: true });
    const p = await passenger(h, 101, 'Айгуль', '+79170000002');
    const trip = await postTrip(201, { time: '17:00' });
    const res = await submitBooking({
      tripId: trip.id,
      bookedBy: await dbId(101),
      passenger: { name: 'Айгуль', phone: '+79170000002', type: 'adult' },
      from: { localityId: 1, address: 'ул. Ленина, 12' },
      to: { localityId: 2, address: 'ул. Деловая, 7' },
      seats: 1,
      childSeat: 'none',
      baggage: 'many',
      baggageNote: 'Три коробки',
    });
    expect(res.ok).toBe(true);

    await d.press('Принять');
    // Пассажир видит, что номер для перевода придёт позже, — и предупреждение о мошенниках.
    expect(p.last()).toContain('Водитель ещё не указал номер для перевода');
    expect(p.last()).toContain('никогда не просят перевести на другой номер');
    // Водителя просят указать номер.
    expect(d.all()).toContain('Укажите номер для перевода по СБП');
    await d.press('Указать номер для предоплаты');
    expect(d.last()).toContain('На какой номер пассажиры переводят предоплату');
    await d.press('Тот же');
    await d.press('Т-Банк');
    expect(d.all()).toContain('Реквизиты сохранены');

    // Ждущий пассажир сразу получает номер — из данных водителя в боте.
    expect(p.last()).toContain('+7 917 000-00-01 (Т-Банк), получатель — Ильдар Г.');
    const driver = (await getDriver(await dbId(201)))!;
    expect(driver).toMatchObject({ payPhone: '+79170000001', payBank: 'Т-Банк', status: 'approved' });
    // Номер не проверяет админ, поэтому он получает уведомление.
    const admin = h.user(ADMIN_ID);
    expect(admin.all()).toContain('Водитель указал номер для предоплаты');
    expect(admin.all()).toContain('+7 917 000-00-01, Т-Банк');

    // Смена номера: админу — «был / стал», пассажиру — предупреждение не платить дважды.
    await d.text('👤 Мои данные');
    await d.press('Изменить номер для предоплаты');
    await d.text('8 917 999-88-77');
    await d.press('Сбербанк');
    expect(admin.all()).toContain('Водитель сменил номер для предоплаты');
    expect(admin.all()).toContain('Был: +7 917 000-00-01, Т-Банк');
    expect(admin.all()).toContain('Стал: +7 917 999-88-77, Сбербанк');
    expect(p.last()).toContain('Водитель сменил номер для предоплаты');
    expect(p.last()).toContain('повторно не переводите');
    expect(p.last()).toContain('+7 917 999-88-77 (Сбербанк)');
  });

  it('«Мои данные»: номер для предоплаты и детское кресло — без повторной проверки', async () => {
    const d = await approvedDriver(h, 201, 'Ильдар', '+79170000001', { short: true });
    const id = await dbId(201);

    await d.text('👤 Мои данные');
    expect(d.last()).toContain('Реквизиты для предоплаты не указаны');
    expect(d.last()).not.toContain('Мест для пассажиров');

    await d.press('У меня есть детское кресло');
    expect((await getDriver(id))!.childSeat).toBe(true);
    expect(d.last()).toContain('Есть детское кресло');
    expect(d.buttons()).toContain('👶 Детского кресла больше нет');

    await d.press('Указать номер для предоплаты');
    await d.text('8 917 123-45-67');
    await d.press('Сбербанк');
    expect(await getDriver(id)).toMatchObject({ payPhone: '+79171234567', payBank: 'Сбербанк', childSeat: true, status: 'approved' });
  });
});
