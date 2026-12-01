import type { InlineKeyboard } from 'grammy';
import { app } from '../app.js';
import { t } from '../i18n.js';
import { esc } from '../lib/format.js';
import { log } from '../logger.js';
import { botLink } from '../services/links.js';
import { broadcastRecipients } from '../services/users.js';
import { MAX_ID_BASE } from '../max/ids.js';
import { kb, send, type Btn } from './tg.js';

/**
 * Рассылка всем, кто открывал бота в Telegram. Админ пишет текст, видит, как он будет выглядеть
 * и сколько человек его получат, и только потом нажимает «Отправить».
 *
 * Черновик хранится в памяти по Telegram ID админа: после перезапуска бота его надо написать заново.
 * Отправка идёт в фоне, чтобы бот не замирал для остальных, пока письма расходятся.
 */
interface Draft {
  text: string;
  /** Кнопка «Открыть в MAX» под сообщением. */
  maxButton: boolean;
}

const drafts = new Map<number, Draft>();
let running: Promise<void> = Promise.resolve();
let busy = false;

/** Пауза между сообщениями: Telegram пропускает не больше ~30 сообщений в секунду. */
const PAUSE_MS = 40;

/** Метка ссылки на бота в MAX: в «Источниках» видно, сколько человек пришло из рассылки. */
export const BROADCAST_SOURCE = 'tg';

/** Ссылка на бота в MAX, если он подключён. */
const maxLink = (): string | null => botLink(`s_${BROADCAST_SOURCE}`, MAX_ID_BASE);

export function saveDraft(adminTg: number, text: string): void {
  drafts.set(adminTg, { text, maxButton: !!maxLink() });
}

export function toggleMaxButton(adminTg: number): boolean {
  const d = drafts.get(adminTg);
  if (!d) return false;
  d.maxButton = !d.maxButton;
  return true;
}

/** Сообщение так, как его увидят люди. */
function message(d: Draft): { text: string; markup?: InlineKeyboard } {
  const link = d.maxButton ? maxLink() : null;
  return { text: esc(d.text), markup: link ? kb([[{ text: t('bc-btn-open-max'), url: link }]]) : undefined };
}

/** Экран проверки перед отправкой. Без черновика — null. */
export async function previewScreen(adminTg: number): Promise<{ text: string; markup: InlineKeyboard } | null> {
  const d = drafts.get(adminTg);
  if (!d) return null;
  const n = (await broadcastRecipients()).length;
  const link = maxLink();
  const rows: Btn[][] = [];
  if (link) rows.push([{ text: t(d.maxButton ? 'bc-max-button-on' : 'bc-max-button-off'), data: 'a:bc:mx' }]);
  rows.push([{ text: t('bc-send', { n }), data: 'a:bc:go', style: 'success' }]);
  rows.push([{ text: t('bc-edit'), data: 'a:bc' }]);
  rows.push([{ text: t('adm-menu-back'), data: 'a:menu' }]);
  return { text: `${t('bc-preview', { n })}\n\n${message(d).text}`, markup: kb(rows) };
}

/**
 * Запустить рассылку черновика. Возвращает число получателей или причину отказа.
 * Итог (сколько дошло) придёт админу отдельным сообщением.
 */
export async function startBroadcast(adminTg: number): Promise<number | 'no-draft' | 'busy'> {
  if (busy) return 'busy';
  const d = drafts.get(adminTg);
  if (!d) return 'no-draft';
  // Черновик забираем сразу: повторное нажатие «Отправить» не разошлёт его второй раз.
  drafts.delete(adminTg);
  busy = true;
  let ids: number[];
  try {
    ids = await broadcastRecipients();
  } catch (e) {
    busy = false;
    throw e;
  }
  const msg = message(d);
  log.info({ admin: adminTg, recipients: ids.length }, 'Рассылка: старт');
  running = (async () => {
    let ok = 0;
    try {
      for (const [i, id] of ids.entries()) {
        if (i > 0) await new Promise((r) => setTimeout(r, PAUSE_MS));
        if ((await send(id, msg.text, msg.markup)) !== null) ok++;
      }
    } catch (e) {
      log.error({ err: e }, 'Рассылка прервалась');
    } finally {
      busy = false;
    }
    log.info({ admin: adminTg, sent: ok, failed: ids.length - ok }, 'Рассылка: готово');
    await send(adminTg, t('bc-done', { ok, total: ids.length, failed: ids.length - ok }), kb([[{ text: t('adm-menu-back'), data: 'a:menu' }]]));
  })();
  return ids.length;
}

/** Дождаться окончания текущей рассылки (для тестов). */
export function broadcastDone(): Promise<void> {
  return running;
}
