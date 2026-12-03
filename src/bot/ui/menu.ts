import { Keyboard } from 'grammy';
import { app, isAdminTg } from '../../app.js';
import type { UserRow } from '../../db/schema.js';
import { t } from '../../i18n.js';
import { getDriverRow } from '../../services/drivers.js';
import { appOn, onMax } from '../platform.js';
import { send } from '../tg.js';

/** Подписи кнопок главного меню. Нажатие приходит боту обычным текстом. */
export const MENU_KEYS = [
  'menu-find',
  'menu-send-parcel',
  'menu-board',
  'menu-my-trips',
  'menu-help',
  'menu-become-driver',
  'menu-to-driver',
  'menu-post-trip',
  'menu-driver-trips',
  'menu-requests',
  'menu-driver-data',
  'menu-to-passenger',
  'menu-admin',
] as const;

export type MenuKey = (typeof MENU_KEYS)[number];

export function menuKeyOf(text: string | undefined): MenuKey | undefined {
  if (!text) return undefined;
  return MENU_KEYS.find((k) => t(k) === text);
}

export async function mainKeyboard(user: UserRow): Promise<Keyboard> {
  const k = new Keyboard();
  const driver = await getDriverRow(user.id);
  if (user.activeRole === 'driver' && driver) {
    k.text(t('menu-post-trip')).row();
    k.text(t('menu-driver-trips')).text(t('menu-requests')).row();
    k.text(t('menu-board')).text(t('menu-driver-data')).row();
    k.text(t('menu-help')).text(t('menu-to-passenger'));
  } else {
    passengerRows(k, !!driver);
  }
  if (isAdminTg(user.telegramId)) k.row().text(t('menu-admin'));
  return withApp(k, user.telegramId);
}

/**
 * Меню человека, который ещё не регистрировался: то же, что у пассажира.
 * «Найти поездку» и «Доска» работают сразу, остальное начинает регистрацию.
 */
export function guestKeyboard(chatId: number): Keyboard {
  return withApp(passengerRows(new Keyboard(), false), chatId);
}

function passengerRows(k: Keyboard, driver: boolean): Keyboard {
  k.text(t('menu-find')).row();
  k.text(t('menu-send-parcel')).text(t('menu-my-trips')).row();
  k.text(t('menu-board')).text(t('menu-help')).row();
  return k.text(t(driver ? 'menu-to-driver' : 'menu-become-driver'));
}

function withApp(k: Keyboard, chatId: number): Keyboard {
  // В Telegram приложение открывается кнопкой слева от поля ввода, а в MAX такой нет — кнопка в меню.
  if (onMax(chatId) && appOn(chatId)) k.row().webApp(t('menu-app'), app.miniappUrl!);
  return k.resized().persistent();
}

/** Показать главное меню (большие кнопки внизу экрана). */
export async function showMenu(user: UserRow, text?: string): Promise<void> {
  const title = text ?? t(user.activeRole === 'driver' ? 'menu-title-driver' : 'menu-title-passenger');
  await send(user.telegramId, title, await mainKeyboard(user));
}
