import { Composer } from 'grammy';
import { t } from '../../i18n.js';
import { log } from '../../logger.js';
import { listRoutes } from '../../services/board.js';
import { parseStartLink, startPayloadOf } from '../../services/links.js';
import { noteRegStart } from '../../services/stats.js';
import { channelNote, type RegIntent } from '../conversations/registration.js';
import type { MyContext } from '../context.js';
import { enter } from '../enter.js';
import { sendTripLanding } from '../landing.js';
import { appKey, appOn } from '../platform.js';
import { answerCb, send } from '../tg.js';
import { guestKeyboard, menuKeyOf } from '../ui/menu.js';
import { boardScreen, guestBoard } from './board.js';
import { help } from './passenger.js';

/**
 * Человек, который ещё не регистрировался (гость). Он сразу видит рейсы: доску и карточку рейса по ссылке.
 * Имя и телефон спрашиваем только тогда, когда он нажал то, для чего они нужны:
 * «Забронировать», «Оставить заявку», «Посылка», «Мои поездки», «Я водитель».
 * После регистрации он попадает туда, откуда начал (conversations/registration.ts).
 *
 * Гость видит не больше, чем пост канала: время, направление, имя водителя, машину, места, цену, «Проверен».
 * Заявок пассажиров, телефонов, госномеров и адресов — нет.
 */
export const guest = new Composer<MyContext>();

/** Начать регистрацию ради действия. */
export async function startRegistration(ctx: MyContext, intent: RegIntent): Promise<void> {
  if (ctx.callbackQuery) await answerCb(ctx.callbackQuery.id);
  // Для воронки в админке: человек захотел забронировать (или другое действие) и дошёл до согласия.
  if (ctx.from && !ctx.isAdmin) await noteRegStart(ctx.from.id).catch((err) => log.warn({ err }, 'Не удалось отметить начало регистрации'));
  await enter(ctx, 'registration', intent);
}

/** Приветствие с меню внизу экрана. Под ним — доска или карточка рейса. */
async function welcome(ctx: MyContext, about: 'guest-intro-board' | 'guest-intro-trip'): Promise<void> {
  const chatId = ctx.chat!.id;
  const text = [t('reg-intro'), appOn(chatId) ? t(appKey(chatId, 'reg-intro-ways')) : '', t(about)].filter(Boolean).join('\n\n');
  await send(chatId, text + (await channelNote(chatId)), guestKeyboard(chatId));
}

guest.command('start', async (ctx) => {
  const payload = startPayloadOf(ctx.message?.text) ?? '';

  // Из Mini App: «Забронировать» у рейса — сразу регистрация и бронь этого рейса.
  const book = /^bt_(\d{1,9})$/.exec(payload);
  if (book) return startRegistration(ctx, { kind: 'book', tripId: Number(book[1]) });

  // Из Mini App: доска (b_t_0_2026-11-10) или заявка (b_req_…) на маршрут и день.
  const toBoard = /^b_(t|r|req)_(\d+)_(\d{4}-\d{2}-\d{2})?$/.exec(payload);
  if (toBoard) {
    const [, tab, ri, day] = toBoard;
    const route = (await listRoutes())[Number(ri)];
    if (tab === 'req' && route && day) {
      return startRegistration(ctx, { kind: 'request', directionId: route.directionId, fromSide: route.fromSide, day });
    }
    return boardScreen(ctx, 't', Number(ri), day);
  }

  // Ссылка на рейс (из объявления водителя или из канала) — сразу карточка рейса, регистрация — по «Еду с ним».
  const link = parseStartLink(payload);
  if (link?.kind === 'trip') {
    await welcome(ctx, 'guest-intro-trip');
    return sendTripLanding(ctx.chat.id, link.tripId);
  }

  await welcome(ctx, 'guest-intro-board');
  await guestBoard(ctx);
});

guest.command(['find', 'board', 'menu', 'cancel'], (ctx) => guestBoard(ctx));
guest.command('help', help);
guest.command('trips', (ctx) => startRegistration(ctx, { kind: 'trips' }));
guest.command('parcel', (ctx) => startRegistration(ctx, { kind: 'parcel' }));

// Большие кнопки меню: поиск и доска работают сразу, остальное — через регистрацию.
guest.on('message:text', async (ctx, next) => {
  switch (menuKeyOf(ctx.message.text)) {
    case 'menu-find':
    case 'menu-board':
      return guestBoard(ctx);
    case 'menu-help':
      return help(ctx);
    case 'menu-send-parcel':
      return startRegistration(ctx, { kind: 'parcel' });
    case 'menu-my-trips':
      return startRegistration(ctx, { kind: 'trips' });
    case 'menu-become-driver':
      return startRegistration(ctx, { kind: 'driver' });
    default:
      return next();
  }
});

// Доска: листать дни и направления можно без регистрации.
guest.callbackQuery('b:home', (ctx) => guestBoard(ctx));
guest.callbackQuery(/^b:[tr]:(\d+):(\d{4}-\d{2}-\d{2})(?::(\d+))?$/, (ctx) =>
  boardScreen(ctx, 't', Number(ctx.match[1]), ctx.match[2], Number(ctx.match[3] ?? 0)),
);
guest.callbackQuery('p:find', async (ctx) => {
  await answerCb(ctx.callbackQuery.id);
  await guestBoard(ctx);
});

// Действия, для которых нужны имя и телефон.
guest.callbackQuery(/^p:bt:(\d+)$/, (ctx) => startRegistration(ctx, { kind: 'book', tripId: Number(ctx.match[1]) }));
guest.callbackQuery(/^b:(find|req):(\d+):(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
  const route = (await listRoutes())[Number(ctx.match[2])];
  if (!route) return guestBoard(ctx);
  await startRegistration(ctx, { kind: ctx.match[1] === 'req' ? 'request' : 'find', directionId: route.directionId, fromSide: route.fromSide, day: ctx.match[3]! });
});
guest.callbackQuery('p:pcnew', (ctx) => startRegistration(ctx, { kind: 'parcel' }));
guest.callbackQuery('p:trips', (ctx) => startRegistration(ctx, { kind: 'trips' }));
guest.callbackQuery('g:drv', (ctx) => startRegistration(ctx, { kind: 'driver' }));
guest.callbackQuery('noop', (ctx) => answerCb(ctx.callbackQuery.id));

// Старая кнопка или непонятное сообщение — снова рейсы.
guest.on('callback_query', async (ctx) => {
  await answerCb(ctx.callbackQuery.id);
  await guestBoard(ctx);
});
guest.on('message', async (ctx) => {
  // Меню внизу экрана — заново: человек мог бросить регистрацию на шаге телефона,
  // и тогда внизу осталась только кнопка «Поделиться номером».
  await send(ctx.chat.id, t('guest-board-hint'), guestKeyboard(ctx.chat.id));
  await guestBoard(ctx);
});
// Всё остальное (правка сообщения и т. п.) гостю не отвечаем, но и дальше не пускаем:
// обработчики после этого рассчитывают на зарегистрированного человека.
guest.use(() => undefined);
