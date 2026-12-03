import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { signInitData, verifyInitData } from '../src/api/auth.js';
import { createApi } from '../src/api/server.js';
import { getBooking } from '../src/services/bookings.js';
import { getDriver } from '../src/services/drivers.js';
import { getTrip } from '../src/services/trips.js';
import { approvedDriver, dbId, passenger, postTrip, setup, type Harness } from './helpers.js';

const TOKEN = '1:TEST';
const NOW = '2026-11-10T06:00:00Z';

let h: Harness;
let api: ReturnType<typeof createApi>;
beforeEach(async () => {
  h = await setup({ now: NOW });
  api = createApi({ botToken: TOKEN });
});
afterEach(() => h.close());

/** Запрос к API от имени пользователя Telegram с настоящей подписью initData. */
async function call(tgId: number | null, method: string, path: string, body?: unknown) {
  const res = await api.request(path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(tgId ? { authorization: `tma ${signInitData({ id: tgId, first_name: 'T' }, TOKEN)}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, json: (await res.json()) as any };
}

const ride = {
  from: { localityId: 1, address: 'ул. Ленина, 12' },
  to: { localityId: 2, address: 'ул. Деловая, 7' },
  seats: 1,
  childSeat: 'none',
  baggage: 'bag',
};

describe('подпись Telegram', () => {
  it('принимает верную подпись, отвергает подделку и устаревшие данные', () => {
    const good = signInitData({ id: 42 }, TOKEN);
    expect(verifyInitData(good, TOKEN)).toMatchObject({ id: 42 });
    expect(verifyInitData(good, 'другой:токен')).toBeNull();
    expect(verifyInitData(good.replace('%22id%22%3A42', '%22id%22%3A43'), TOKEN)).toBeNull(); // подменили ID
    const old = signInitData({ id: 42 }, TOKEN, Math.floor(Date.now() / 1000) - 2 * 24 * 3600);
    expect(verifyInitData(old, TOKEN)).toBeNull();
    expect(verifyInitData('', TOKEN)).toBeNull();
  });

  it('без подписи API закрыт; незарегистрированному — только /api/me и доска с рейсами', async () => {
    expect((await call(null, 'GET', '/api/me')).status).toBe(401);
    expect((await call(null, 'GET', '/api/board')).status).toBe(401);
    const me = await call(777, 'GET', '/api/me');
    expect(me.json).toMatchObject({ registered: false });
    expect((await call(777, 'GET', '/api/form')).status).toBe(403);
    expect((await call(777, 'POST', '/api/bookings', { tripId: 1, ...ride })).json).toMatchObject({ error: 'not_registered' });
    expect((await call(777, 'GET', '/api/bookings')).status).toBe(403);
  });

  it('гость видит доску: рейсы без телефона и госномера, заявок нет', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    const trip = await postTrip(201, { time: '10:00' });
    await passenger(h, 101, 'Айгуль', '+79170000002');
    await call(101, 'POST', '/api/requests', { directionId: 1, fromSide: 'a', day: '2026-11-10', timeKind: 'evening', ...ride });
    expect((await call(101, 'GET', '/api/board')).json.requests).toHaveLength(1);

    const res = await call(777, 'GET', '/api/board');
    expect(res.status).toBe(200);
    expect(res.json).toMatchObject({ guest: true, requests: [] });
    expect(res.json.trips).toHaveLength(1);
    expect(res.json.trips[0]).toMatchObject({ id: trip.id, driver: { name: 'Ильдар' } });
    const raw = JSON.stringify(res.json);
    expect(raw).not.toContain('А123ВС116');
    expect(raw).not.toContain('+79170000001');
    expect(raw).not.toContain('Айгуль');
    // Багажник и заметка водителя про деревни — после регистрации.
    expect(res.json.trips[0].trunk).toBeUndefined();
    expect(res.json.trips[0].villagesNote).toBeUndefined();
    expect((await call(101, 'GET', '/api/board')).json.trips[0].trunk).toBe('free');
    // Фото машины и водителя — после регистрации: на фото бывает виден госномер.
    expect(res.json.trips[0].driver.photoCount).toBe(0);
    expect((await call(777, 'GET', `/api/trips/${trip.id}/photos/0`)).status).toBe(403);
    expect((await call(777, 'GET', `/api/trips/${trip.id}/avatar`)).status).toBe(403);
    expect((await call(101, 'GET', '/api/board')).json.trips[0].driver.photoCount).toBe(2);
  });
});

describe('пассажир в Mini App', () => {
  it('поиск → бронь → подтверждение → отмена; номер машины открывается только после «Принять»', async () => {
    const d = await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await passenger(h, 101, 'Айгуль', '+79170000002');
    const trip = await postTrip(201, { time: '17:00' });

    const form = await call(101, 'GET', '/api/form');
    expect(form.json.localities.map((l: any) => l.name)).toEqual(['Буинск', 'Казань']);
    expect(form.json.days[0]).toMatchObject({ day: '2026-11-10', label: 'Сегодня' });

    const found = await call(101, 'POST', '/api/search', { fromLocalityId: 1, toLocalityId: 2, day: '2026-11-10', timeKind: 'evening', seats: 1 });
    expect(found.json.exact).toHaveLength(1);
    expect(found.json.exact[0].driver).not.toHaveProperty('plate');
    expect(found.json.exact[0].driver).not.toHaveProperty('phone');
    expect(found.json.exact[0].driver).not.toHaveProperty('payPhone');

    // Обратное направление тем же рейсом забронировать нельзя.
    const wrong = await call(101, 'POST', '/api/bookings', { ...ride, tripId: trip.id, from: ride.to, to: ride.from });
    expect(wrong.status).toBe(400);

    const made = await call(101, 'POST', '/api/bookings', { ...ride, tripId: trip.id });
    expect(made.status).toBe(200);
    const id = made.json.booking.id;
    expect(d.last()).toContain('Новая бронь'); // водитель получил уведомление в чате

    let mine = await call(101, 'GET', `/api/bookings/${id}`);
    expect(mine.json.booking.status).toBe('pending');
    expect(mine.json.trip.driver).not.toHaveProperty('plate');

    await d.press('Принять');
    mine = await call(101, 'GET', `/api/bookings/${id}`);
    expect(mine.json.trip.driver).toMatchObject({ plate: 'А123ВС116', phone: '+79170000001' });

    // Чужую бронь не видно и не отменить.
    await passenger(h, 102, 'Чужой', '+79170000005');
    expect((await call(102, 'GET', `/api/bookings/${id}`)).status).toBe(404);
    expect((await call(102, 'POST', `/api/bookings/${id}/cancel`)).status).toBe(409);

    const cancel = await call(101, 'POST', `/api/bookings/${id}/cancel`);
    expect(cancel.json).toMatchObject({ late: false });
    expect((await getTrip(trip.id))!.seatsFree).toBe(3);
  });

  it('бронь за другого человека и заявка, когда рейса нет', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await passenger(h, 101, 'Данис', '+79170000002');
    const trip = await postTrip(201, { time: '17:00' });

    const bad = await call(101, 'POST', '/api/bookings', { ...ride, tripId: trip.id, passenger: { name: 'x1', phone: '12345678901', type: 'adult' } });
    expect(bad.status).toBe(400);

    const made = await call(101, 'POST', '/api/bookings', { ...ride, tripId: trip.id, passenger: { name: 'гульнара', phone: '8 917 555-44-33', type: 'teen' } });
    expect(made.json.booking).toMatchObject({ passengerName: 'Гульнара', passengerPhone: '+79175554433', passengerType: 'teen', isSelf: false });
    expect((await call(101, 'GET', '/api/form')).json.passengers).toMatchObject([{ name: 'Гульнара' }]);

    const req = await call(101, 'POST', '/api/requests', { ...ride, day: '2026-11-12', timeKind: 'morning' });
    expect(req.json).toMatchObject({ escalateMinutes: 30, request: { status: 'open', route: 'Буинск → Казань' } });
    expect((await call(101, 'GET', '/api/bookings')).json.requests).toHaveLength(1);
  });
});

describe('водитель в Mini App', () => {
  it('главная, выкладка рейса с проверками, бронь, поездка', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    const p = await passenger(h, 101, 'Айгуль', '+79170000002');

    expect((await call(101, 'GET', '/api/driver/home')).status).toBe(403); // не водитель

    const trip = { directionId: 1, fromSide: 'a', day: '2026-11-10', minutes: 17 * 60, pickupMode: 'points', pickupPoints: 'ТЦ Мега, Горки', villages: false, seats: 3, trunk: 'free', price: 500 };
    const posted = await call(201, 'POST', '/api/driver/trips', trip);
    // Цену из запроса (старые версии Mini App) не берём: она одна на направление.
    expect(posted.json.trip).toMatchObject({ route: 'Буинск → Казань', pickupPoints: ['ТЦ Мега', 'Горки'], seatsFree: 3, price: 800 });
    expect((await call(201, 'POST', '/api/driver/trips', trip)).json).toEqual({ error: 'duplicate' });
    expect((await call(201, 'POST', '/api/driver/trips', { ...trip, minutes: 8 * 60 })).json).toEqual({ error: 'past' });
    expect((await call(201, 'POST', '/api/driver/trips', { ...trip, day: '2026-11-11', seats: 6 })).json).toEqual({ error: 'seats' });
    const tripId = posted.json.trip.id;

    const made = await call(101, 'POST', '/api/bookings', { ...ride, tripId, pickupPoint: 'Горки' });
    const bookingId = made.json.booking.id;

    const home = await call(201, 'GET', '/api/driver/home');
    expect(home.json.trips).toHaveLength(1);
    expect(home.json.pending).toMatchObject([{ booking: { id: bookingId, passengerName: 'Айгуль', pickupPoint: 'Горки' } }]);
    expect(home.json.routes.map((r: any) => [r.label, r.price])).toEqual([['Буинск → Казань', 800], ['Казань → Буинск', 800]]);

    // Чужой водитель не может управлять рейсом и бронью.
    await approvedDriver(h, 202, 'Рамиль', '+79170000003', { plate: 'В222ВВ116' });
    expect((await call(202, 'GET', `/api/driver/trips/${tripId}`)).status).toBe(404);
    expect((await call(202, 'POST', `/api/driver/bookings/${bookingId}/accept`)).status).toBe(409);
    expect((await call(202, 'POST', `/api/driver/trips/${tripId}/cancel`)).status).toBe(409);

    expect((await call(201, 'POST', `/api/driver/bookings/${bookingId}/accept`)).status).toBe(200);
    expect(p.last()).toContain('Водитель подтвердил бронь');
    expect((await call(201, 'POST', `/api/driver/trips/${tripId}/depart`)).status).toBe(200);
    expect(p.last()).toContain('выехал');
    expect((await call(201, 'POST', `/api/driver/bookings/${bookingId}/eta`, { minutes: 10 })).status).toBe(200);
    expect((await call(201, 'POST', `/api/driver/bookings/${bookingId}/pickup`)).status).toBe(200);
    const view = await call(201, 'GET', `/api/driver/trips/${tripId}`);
    expect(view.json.bookings[0].status).toBe('picked_up');
    expect((await call(201, 'POST', `/api/driver/trips/${tripId}/complete`)).status).toBe(200);
    expect((await getBooking(bookingId))!.status).toBe('completed');
    expect(p.last()).toContain('Поездка завершена');
  });
});

describe('доска в Mini App', () => {
  it('рейсы и заявки на день по направлению; в заявках — имя, но нет телефона и адреса', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await passenger(h, 101, 'Айгуль', '+79170000002');
    await passenger(h, 102, 'Динар', '+79170000004');
    await postTrip(201, { time: '17:00' });
    await call(101, 'POST', '/api/requests', { ...ride, day: '2026-11-10', timeKind: 'evening' });

    const res = await call(102, 'GET', '/api/board?route=1-a&day=2026-11-10');
    expect(res.status).toBe(200);
    expect(res.json.route).toMatchObject({ directionId: 1, fromSide: 'a', label: 'Буинск → Казань' });
    expect(res.json.routes).toHaveLength(2);
    expect(res.json.trips).toHaveLength(1);
    expect(res.json.trips[0].driver).not.toHaveProperty('phone');
    expect(res.json.trips[0].driver).not.toHaveProperty('plate');
    // Фото машины — только их число: file_id из Telegram наружу не уходят.
    expect(res.json.trips[0].driver).toMatchObject({ photoCount: 2 });
    expect(res.json.trips[0].driver).not.toHaveProperty('photos');
    expect(JSON.stringify(res.json.trips)).not.toContain('car1');
    expect(res.json.requests).toEqual([
      expect.objectContaining({ name: 'Айгуль', avatar: true, fromCity: 'Буинск', toCity: 'Казань', seats: 1, timeKind: 'evening' }),
    ]);
    const raw = JSON.stringify(res.json.requests);
    expect(raw).not.toContain('917');
    expect(raw).not.toContain('Ленина');

    // Обратная сторона и другой день — пусто; непонятные параметры — первое направление и сегодня.
    const back = await call(102, 'GET', '/api/board?route=1-b&day=2026-11-11');
    expect(back.json).toMatchObject({ day: '2026-11-11', trips: [], requests: [] });
    const fallback = await call(102, 'GET', '/api/board?route=zzz&day=когда-нибудь');
    expect(fallback.json).toMatchObject({ day: '2026-11-10', route: { directionId: 1, fromSide: 'a' } });
  });
});

describe('фото машины и аватарки в Mini App', () => {
  /** Запрос картинки: статус, тип и байты как текст. */
  async function image(tgId: number | null, path: string) {
    const res = await api.request(path, {
      headers: tgId ? { authorization: `tma ${signInitData({ id: tgId, first_name: 'T' }, TOKEN)}` } : {},
    });
    return { status: res.status, type: res.headers.get('content-type'), body: await res.text() };
  }

  it('пассажир видит все фото машины до брони; файл из Telegram качается один раз', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await passenger(h, 101, 'Айгуль', '+79170000002');
    const trip = await postTrip(201, { time: '17:00' });

    const first = await image(101, `/api/trips/${trip.id}/photos/0`);
    expect(first).toEqual({ status: 200, type: 'image/jpeg', body: 'jpeg:photos/car1.jpg' });
    expect((await image(101, `/api/trips/${trip.id}/photos/1`)).body).toBe('jpeg:photos/car2.jpg');
    await image(101, `/api/trips/${trip.id}/photos/0`);
    expect(h.tg.downloads).toEqual(['photos/car1.jpg', 'photos/car2.jpg']);
    // В ответе нет ссылки на файл Telegram — в ней токен бота.
    expect(first.body).not.toContain(TOKEN);

    expect((await image(101, `/api/trips/${trip.id}/photos/2`)).status).toBe(404);
    expect((await image(101, `/api/trips/999/photos/0`)).status).toBe(404);
    expect((await image(null, `/api/trips/${trip.id}/photos/0`)).status).toBe(401);
  });

  it('фото профиля водителя — если оно есть и открыто', async () => {
    await approvedDriver(h, 201, 'Ильдар', '+79170000001');
    await approvedDriver(h, 202, 'Рамиль', '+79170000003', { plate: 'В222ВВ116' });
    await passenger(h, 101, 'Айгуль', '+79170000002');
    const withPhoto = await postTrip(201, { time: '17:00' });
    const without = await postTrip(202, { time: '18:00' });
    h.tg.profilePhotos.set(201, 'ava201');

    // Берётся размер, которого хватает на кружок, а не самый большой.
    expect(await image(101, `/api/trips/${withPhoto.id}/avatar`)).toMatchObject({ status: 200, body: 'jpeg:photos/ava201-s.jpg' });
    expect((await image(101, `/api/trips/${without.id}/avatar`)).status).toBe(404);
  });

  it('фото профиля пассажира в заявке — только когда он едет сам и заявка открыта', async () => {
    await passenger(h, 101, 'Айгуль', '+79170000002');
    await passenger(h, 102, 'Динар', '+79170000004');
    h.tg.profilePhotos.set(101, 'ava101');
    const self = await call(101, 'POST', '/api/requests', { ...ride, day: '2026-11-10', timeKind: 'evening' });
    const forSon = await call(101, 'POST', '/api/requests', {
      ...ride,
      day: '2026-11-10',
      timeKind: 'morning',
      passenger: { name: 'Артур Галиев', phone: '+79175556677', type: 'teen' },
    });

    const board = await call(102, 'GET', '/api/board?route=1-a&day=2026-11-10');
    expect(board.json.requests).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: self.json.request.id, name: 'Айгуль', avatar: true }),
        // За другого человека — только имя без фамилии и буква вместо фото того, кто оставил заявку.
        expect.objectContaining({ id: forSon.json.request.id, name: 'Артур', avatar: false }),
      ]),
    );
    expect(JSON.stringify(board.json.requests)).not.toContain('Галиев');

    expect(await image(102, `/api/requests/${self.json.request.id}/avatar`)).toMatchObject({ status: 200, body: 'jpeg:photos/ava101-s.jpg' });
    expect((await image(102, `/api/requests/${forSon.json.request.id}/avatar`)).status).toBe(404);

    // Заявку отменили — её фото больше не отдаётся чужим.
    await h.user(101).pressData(`p:rqx:${self.json.request.id}`);
    expect((await image(102, `/api/requests/${self.json.request.id}/avatar`)).status).toBe(404);
  });
});

describe('водитель с короткой анкетой в Mini App', () => {
  it('рейс: до 6 мест и один раз вопрос про кресло; бронь с багажом без реквизитов', async () => {
    const d = await approvedDriver(h, 201, 'Ильдар', '+79170000001', { short: true });
    await passenger(h, 101, 'Айгуль', '+79170000002');

    const home = await call(201, 'GET', '/api/driver/home');
    expect(home.json.driver).toMatchObject({ seats: 6, childSeat: null });

    const trip = { directionId: 1, fromSide: 'a', day: '2026-11-10', minutes: 17 * 60, pickupMode: 'door', villages: false, seats: 6, trunk: 'free', childSeat: true };
    const posted = await call(201, 'POST', '/api/driver/trips', trip);
    expect(posted.json.trip).toMatchObject({ seatsTotal: 6 });
    expect((await getDriver(await dbId(201)))!.childSeat).toBe(true);
    // Ответ сохраняется один раз: дальше поле не меняет данные водителя.
    await call(201, 'POST', '/api/driver/trips', { ...trip, minutes: 19 * 60, childSeat: false });
    expect((await getDriver(await dbId(201)))!.childSeat).toBe(true);

    const made = await call(101, 'POST', '/api/bookings', { ...ride, tripId: posted.json.trip.id, baggage: 'many' });
    expect(made.status).toBe(200);
    await d.press('Принять');
    const mine = await call(101, 'GET', `/api/bookings/${made.json.booking.id}`);
    expect(mine.json.booking).toMatchObject({ prepayRequired: true });
    expect(mine.json.trip.driver).toMatchObject({ payPhone: null, payBank: null, plate: 'А123ВС116' });
  });
});
