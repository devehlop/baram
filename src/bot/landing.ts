import { t } from '../i18n.js';
import { dayKey, now } from '../lib/time.js';
import { boardDays, listRoutes } from '../services/board.js';
import { getTrip, type TripView } from '../services/trips.js';
import { dropScreen, kb, send, setScreen } from './tg.js';
import { tripCard } from './ui/cards.js';

/** Рейс ещё можно забронировать: выложен, не уехал, есть места. */
export function bookable(trip: TripView, seats = 1): boolean {
  return trip.status === 'published' && trip.seatsFree >= seats && new Date(trip.departsAt) > now();
}

/**
 * Человек открыл ссылку на рейс (из объявления водителя в чате или из поста канала):
 * карточка рейса и «Еду с ним». Рейс ушёл или мест нет — объясняем и предлагаем поискать другие.
 * viewerId не задан — человек ещё не регистрировался: карточка та же (без телефона и госномера),
 * «Еду с ним» начнёт регистрацию, а «Другие рейсы» откроют доску на маршрут и день этого рейса.
 */
export async function sendTripLanding(chatId: number, tripId: number, viewerId?: number): Promise<void> {
  const trip = await getTrip(tripId);
  const others = [{ text: t('btn-other-trips'), data: viewerId === undefined ? await guestBoardData(trip) : 'p:find' }];
  if (!trip || trip.status !== 'published' || new Date(trip.departsAt) <= now()) {
    await send(chatId, t('landing-trip-unavailable'), kb([others]));
    return;
  }
  if (viewerId !== undefined && trip.driverId === viewerId) {
    await send(chatId, `${t('landing-own-trip')}\n\n${tripCard(trip)}`, kb([[{ text: t('btn-open-trip'), data: `d:t:${trip.id}` }]]));
    return;
  }
  if (!bookable(trip)) {
    // Рейс ещё в силе, но мест нет: карточку показываем, чтобы человек понял, о чём речь.
    await send(chatId, `${tripCard(trip, { guest: viewerId === undefined })}\n\n${t('landing-trip-full')}`, kb([others]));
    return;
  }
  // Карточка рейса — открытый экран: «Еду с ним» продолжит бронь в этом же сообщении.
  await dropScreen(chatId);
  const id = await send(
    chatId,
    `${t('landing-trip-title')}\n\n${tripCard(trip, { guest: viewerId === undefined })}`,
    kb([
      [{ text: t('btn-book-this-trip'), data: `p:bt:${trip.id}`, style: 'success' }],
      others,
    ]),
  );
  setScreen(chatId, id);
}

/** Кнопка доски для гостя: маршрут и день рейса, если день ещё на доске; иначе доска с начала. */
async function guestBoardData(trip: TripView | null | undefined): Promise<string> {
  if (!trip) return 'b:home';
  const ri = (await listRoutes()).findIndex((r) => r.directionId === trip.directionId && r.fromSide === trip.fromSide);
  const day = dayKey(trip.departsAt);
  return ri >= 0 && (await boardDays()).includes(day) ? `b:t:${ri}:${day}` : 'b:home';
}
