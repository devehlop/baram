import type { Context } from 'grammy';
import { t } from '../../i18n.js';
import { esc, fmtPhone, normalizePhone } from '../../lib/format.js';
import { getDriver, setPayDetails } from '../../services/drivers.js';
import { getUserByTg } from '../../services/users.js';
import { sendPrepayDetails } from '../actions.js';
import type { MyConversation } from '../context.js';
import { notifyAdmins } from '../tg.js';
import { showMenu } from '../ui/menu.js';
import { grid, Wizard } from '../wizard.js';

const BANKS = ['Сбербанк', 'Т-Банк', 'Альфа-Банк', 'ВТБ', 'Ак Барс Банк'];

/**
 * Реквизиты для предоплаты за крупный багаж: номер СБП и банк.
 * В анкете их нет — спрашиваем, когда впервые понадобятся, или по кнопке в «Мои данные».
 * Повторной проверки админом не требуют, но админ получает уведомление о каждом указании и смене номера.
 * Ждущие пассажиры сразу получают номер.
 */
export async function payDetails(conv: MyConversation, ctx: Context): Promise<void> {
  const w = new Wizard(conv, ctx.chat!.id, ctx.callbackQuery?.message?.message_id);
  const telegramId = ctx.from!.id;
  const me = await w.ext(async () => {
    const user = await getUserByTg(telegramId);
    const driver = user && (await getDriver(user.id));
    return user && driver ? { userId: user.id, phone: user.phone, name: user.name, fullName: driver.fullName } : null;
  });
  if (!me) return;

  const back = async () => {
    await w.ext(async () => {
      const u = await getUserByTg(telegramId);
      if (u) await showMenu(u);
    });
  };

  let payPhone: string | null = null;
  while (!payPhone) {
    const a = await w.ask({
      text: t('drv-ask-pay-phone'),
      rows: [[{ text: t('drv-pay-same', { phone: fmtPhone(me.phone) }), data: 'same' }]],
      acceptText: true,
      back: false,
      hint: t('drv-pay-phone-hint'),
      validate: (v) => (normalizePhone(v) ? null : t('drv-pay-phone-hint')),
    });
    if (a.kind === 'btn') payPhone = me.phone;
    else if (a.kind === 'text') payPhone = normalizePhone(a.text);
    else return back();
    if (!payPhone) continue;

    const b = await w.ask({
      text: t('drv-ask-bank'),
      rows: grid(BANKS.map((x, i) => ({ text: x, data: `b${i}` })), 2),
      acceptText: true,
      validate: (v) => (v.length >= 2 && v.length <= 40 ? null : t('hint-text-length', { min: 2, max: 40 })),
    });
    if (b.kind === 'home') return back();
    if (b.kind === 'back') {
      payPhone = null;
      continue;
    }
    const bank = b.kind === 'btn' ? BANKS[Number(b.data.slice(1))]! : b.kind === 'text' ? b.text : null;
    if (!bank) return back();
    const phone: string = payPhone;
    await w.ext(async () => {
      const before = await getDriver(me.userId);
      const old = before?.payPhone && before.payBank ? { phone: before.payPhone, bank: before.payBank } : null;
      await setPayDetails(me.userId, phone, bank);
      const changed = !!old && (old.phone !== phone || old.bank !== bank);
      // Номер не проверяет админ, поэтому сообщаем ему о каждом указании и каждой смене.
      if (!old || changed) {
        await notifyAdmins(
          t(old ? 'adm-pay-changed' : 'adm-pay-set', {
            fullName: esc(me.fullName),
            name: esc(me.name),
            phone: fmtPhone(phone),
            bank: esc(bank),
            oldPhone: old ? fmtPhone(old.phone) : '',
            oldBank: old ? esc(old.bank) : '',
          }),
        );
      }
      await sendPrepayDetails(me.userId, changed);
      const u = await getUserByTg(telegramId);
      if (u) await showMenu(u, t('drv-pay-saved', { phone: fmtPhone(phone), bank: esc(bank) }));
    });
  }
}
