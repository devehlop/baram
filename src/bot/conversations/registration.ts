import type { Context } from 'grammy';
import type { Role, Side } from '../../db/schema.js';
import { t } from '../../i18n.js';
import { esc } from '../../lib/format.js';
import { publicChannelLink } from '../../services/directions.js';
import { visitorSource } from '../../services/stats.js';
import { createUser, getUserByTg } from '../../services/users.js';
import type { MyConversation } from '../context.js';
import { appKey, appOn, onMax } from '../platform.js';
import { showMenu } from '../ui/menu.js';
import { column, Wizard } from '../wizard.js';
import { runDriverForm } from './driverForm.js';
import { parcel } from './parcel.js';
import { search } from './search.js';

/** Имя вводит сам человек: в профиле Telegram часто ник или чужое имя. */
export function cleanName(raw: string): string | null {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (s.length < 2 || s.length > 40) return null;
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(s)) return null;
  return s.replace(/(^|[\s-])\p{Ll}/gu, (m) => m.toUpperCase());
}

/**
 * Ради чего человек регистрируется. Регистрация начинается не по «Старт», а когда человек нажал то,
 * для чего нужны имя и телефон, — и после неё сразу продолжается это действие.
 * Роль понятна из кнопки: «Я водитель» — водитель, остальное — пассажир.
 */
export type RegIntent =
  | { kind: 'book'; tripId: number }
  | { kind: 'request' | 'find'; directionId: number; fromSide: Side; day: string }
  | { kind: 'parcel' | 'trips' | 'driver' };

/**
 * Согласие на обработку данных → имя → телефон кнопкой → продолжение того, ради чего пришли.
 * Водитель сразу продолжает анкетой.
 * Источник (метка из ссылки ?start=s_…) берётся из учёта визитов: человек мог прийти по ссылке
 * несколькими сообщениями раньше.
 * Недоделанные регистрации старого вида не продолжаются: при запуске бот очищает все сценарии (src/index.ts).
 */
export async function registration(conv: MyConversation, ctx: Context, intent: RegIntent): Promise<void> {
  const chatId = ctx.chat!.id;
  const from = ctx.from!;
  const w = new Wizard(conv, chatId, ctx.callbackQuery?.message?.message_id);

  // Согласие на обработку данных — до того, как спрашиваем имя и телефон. Без него ничего не сохраняем.
  const consent = await w.ask({
    text: `${t(`reg-why-${intent.kind}`)}\n\n${t('reg-consent')}`,
    rows: column([{ text: t('reg-consent-yes'), data: 'yes' }]),
    back: false,
    home: false,
  });
  if (consent.kind !== 'btn' || consent.data !== 'yes') return;

  const role: Role = intent.kind === 'driver' ? 'driver' : 'passenger';

  const nameAns = await w.ask({
    text: t('reg-ask-name'),
    acceptText: true,
    back: false,
    home: false,
    hint: t('reg-name-hint'),
    validate: (x) => (cleanName(x) ? null : t('reg-name-hint')),
  });
  if (nameAns.kind !== 'text') return;
  const name = cleanName(nameAns.text)!;

  // Телефон — только кнопкой: Telegram отдаёт номер, привязанный к аккаунту, его не подделать.
  const phoneAns = await w.ask({
    text: t(onMax(chatId) ? 'reg-ask-phone-max' : 'reg-ask-phone', { name: esc(name) }),
    shareContactButton: t('reg-share-phone'),
    back: false,
    home: false,
    hint: t(onMax(chatId) ? 'reg-phone-hint-max' : 'reg-phone-hint'),
  });
  if (phoneAns.kind !== 'contact') return;

  const userName = name;
  await w.ext(async () => {
    const source = await visitorSource(from.id);
    await createUser({ telegramId: from.id, username: from.username, name: userName, phone: phoneAns.phone, role, source });
  });

  if (role === 'driver') {
    const channel = await w.ext(() => channelNote(chatId));
    await w.say(t('reg-done-driver', { name: esc(name) }) + channel, { remove_keyboard: true });
    await runDriverForm(w, from.id);
    return;
  }

  // Пришли за бронью, заявкой или посылкой — возвращаем меню и сразу продолжаем с того же места.
  if (intent.kind === 'book' || intent.kind === 'request' || intent.kind === 'find' || intent.kind === 'parcel') {
    await w.ext(async () => {
      const user = await getUserByTg(from.id);
      if (user) await showMenu(user, t(`reg-done-go-${intent.kind}`, { name: esc(userName) }));
    });
    if (intent.kind === 'parcel') return parcel(conv, ctx);
    if (intent.kind === 'book') return search(conv, ctx, { tripId: intent.tripId });
    const { directionId, fromSide, day } = intent as Extract<RegIntent, { directionId: number }>;
    return search(conv, ctx, { directionId, fromSide, day, request: intent.kind === 'request' });
  }

  await w.ext(async () => {
    const user = await getUserByTg(from.id);
    if (!user) return;
    const appNote = appOn(chatId) ? `\n\n${t(appKey(chatId, 'reg-done-app'))}` : '';
    await showMenu(user, t(onMax(chatId) ? 'reg-done-passenger-max' : 'reg-done-passenger', { name: esc(userName) }) + appNote + (await channelNote(chatId)));
  });
}

/**
 * Строка про канал с рейсами; пустая, если у канала нет публичной ссылки.
 * Человеку из MAX — тоже пустая: канал есть только в Telegram, ссылка увела бы его в другой мессенджер.
 */
export async function channelNote(chatId: number): Promise<string> {
  if (onMax(chatId)) return '';
  const link = await publicChannelLink();
  return link ? `\n\n${t('reg-channel', { link })}` : '';
}
