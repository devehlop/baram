import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getDriver } from '../src/services/drivers.js';
import { listDriverTrips } from '../src/services/trips.js';
import { approvedDriver, dbId, setup, type Harness } from './helpers.js';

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

  it('«Мои данные»: детское кресло — без повторной проверки', async () => {
    const d = await approvedDriver(h, 201, 'Ильдар', '+79170000001', { short: true });
    const id = await dbId(201);

    await d.text('👤 Мои данные');
    expect(d.last()).not.toContain('Мест для пассажиров');

    await d.press('У меня есть детское кресло');
    expect((await getDriver(id))!.childSeat).toBe(true);
    expect(d.last()).toContain('Есть детское кресло');
    expect(d.buttons()).toContain('👶 Детского кресла больше нет');
    expect((await getDriver(id))!.status).toBe('approved');
  });
});
