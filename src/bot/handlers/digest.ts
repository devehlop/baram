import { Composer } from 'grammy';
import { t } from '../../i18n.js';
import { listRoutes } from '../../services/board.js';
import { deleteDigest, digestByMessage, resubscribeDay, subscribeDay, unsubscribeDay } from '../../services/digest.js';
import { loadSettings } from '../../services/settings.js';
import type { MyContext } from '../context.js';
import { changeDigest, syncDigestOf } from '../digest.js';
import { isMaxId } from '../../max/ids.js';
import { entryOf } from '../../max/messages.js';
import { answerCb, edit, kb, markReceipt } from '../tg.js';
import { boardScreen } from './board.js';

/**
 * Кнопки «Рейсов на день» (src/bot/digest.ts). Работают и у гостя: подписка — по id чата, без регистрации.
 *
 * dg:on:<маршрут>:<день> / dg:no:<маршрут>:<день> — включить или выключить маршрут на доске;
 * dg:all:<маршрут>:<день> — все рейсы дня на доске; dg:off — «Не присылать» под сводкой; dg:again — включить снова.
 */
export const digest = new Composer<MyContext>();

digest.callbackQuery(/^dg:(on|no):(\d+):(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
  const chatId = ctx.chat!.id;
  const ri = Number(ctx.match[2]);
  const day = ctx.match[3]!;
  const route = (await listRoutes())[ri];
  if (!route) return boardScreen(ctx);
  if (ctx.match[1] === 'on') {
    await changeDigest(chatId, () => subscribeDay(chatId, route));
    const s = await loadSettings();
    await answerCb(ctx.callbackQuery.id, t('digest-on-toast', { route: route.label, hour: s.digest_hour }), true);
  } else {
    await changeDigest(chatId, () => unsubscribeDay(chatId, 'user', route));
    await answerCb(ctx.callbackQuery.id, t('digest-no-toast', { route: route.label }));
  }
  // Сначала доска с новой кнопкой, потом — сводка под ней, если на сегодня уже есть рейсы.
  await boardScreen(ctx, 't', ri, day);
  await syncDigestOf(chatId);
});

// «Все рейсы»: доска — новым экраном, а сводка остаётся на месте (иначе доска заняла бы её сообщение).
digest.callbackQuery(/^dg:all:(\d+):(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
  const msg = ctx.callbackQuery.message;
  if (msg) markReceipt(ctx.chat!.id, msg.message_id);
  await boardScreen(ctx, 't', Number(ctx.match[1]), ctx.match[2]);
});

digest.callbackQuery('dg:off', async (ctx) => {
  const chatId = ctx.chat!.id;
  await answerCb(ctx.callbackQuery.id);
  const msg = ctx.callbackQuery.message;
  // Под замком: фоновая задача не успеет вернуть сводку в это сообщение.
  await changeDigest(chatId, async () => {
    await unsubscribeDay(chatId, 'user');
    if (!msg) return;
    // Сводка остаётся в чате текстом «больше не присылаю» и с кнопкой вернуть всё как было.
    const mid = isMaxId(chatId) ? entryOf(msg.message_id)?.mid : null;
    const row = await digestByMessage(chatId, msg.message_id, mid);
    if (row) await deleteDigest(chatId, row.day);
    await edit(chatId, msg.message_id, t('digest-off-done'), kb([[{ text: t('digest-again'), data: 'dg:again' }]]));
  });
  // Сводки на другие дни убираем.
  await syncDigestOf(chatId);
});

digest.callbackQuery('dg:again', async (ctx) => {
  const chatId = ctx.chat!.id;
  const n = await changeDigest(chatId, () => resubscribeDay(chatId));
  const msg = ctx.callbackQuery.message;
  if (n === 0) {
    await answerCb(ctx.callbackQuery.id, t('digest-again-none'), true);
    return;
  }
  const s = await loadSettings();
  await answerCb(ctx.callbackQuery.id, t('digest-again-toast', { hour: s.digest_hour }), true);
  if (msg) await edit(chatId, msg.message_id, t('digest-again-done', { hour: s.digest_hour }));
  await syncDigestOf(chatId);
});
