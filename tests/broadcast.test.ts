import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app, initApp } from '../src/app.js';
import { broadcastDone } from '../src/bot/broadcast.js';
import { visitors } from '../src/db/schema.js';
import { MAX_ID_BASE } from '../src/max/ids.js';
import { broadcastRecipients, setRestriction } from '../src/services/users.js';
import { ADMIN_ID, dbId, passenger, setup, type Harness } from './helpers.js';

const NOW = '2026-11-10T06:00:00Z';
const TEXT = 'Барам теперь есть и в MAX 🎉\nTelegram-бот продолжает работать.';

let h: Harness;
beforeEach(async () => {
  h = await setup({ now: NOW });
});
afterEach(() => h.close());

/** Зарегистрированный 101, только нажавший «Старт» 102, заблокированный 103 и человек из MAX. */
async function people() {
  await passenger(h, 101, 'Айгуль', '+79170000002');
  await h.user(102).text('/start');
  await passenger(h, 103, 'Марат', '+79170000003');
  await setRestriction(await dbId(103), 'blocked', 'спам');
  await h.db.insert(visitors).values({ telegramId: MAX_ID_BASE + 1 });
}

describe('рассылка', () => {
  it('получатели: все из Telegram, кто открывал бота, без заблокированных и людей из MAX', async () => {
    await people();
    expect(await broadcastRecipients()).toEqual([101, 102]);
  });

  it('админ пишет текст, проверяет и отправляет; итог приходит отдельным сообщением', async () => {
    await people();
    initApp({ ...app, maxBotUsername: 'baram_max_bot' });
    const admin = h.user(ADMIN_ID);
    await admin.text('/admin');
    await admin.press('📣 Рассылка');
    expect(admin.last()).toContain('Напишите текст рассылки');
    await admin.text(TEXT);

    // Предпросмотр: сколько получат и текст как есть, с переносами строк.
    expect(admin.last()).toContain('Получат: 2 человека в Telegram');
    expect(admin.last()).toContain(TEXT);
    expect(admin.buttons()).toContain('✓ Кнопка «Открыть в MAX» под сообщением');
    // До нажатия «Отправить» никто ничего не получил.
    expect(h.tg.of(101).some((m) => m.text === TEXT)).toBe(false);
    const before = h.tg.of(101).length;

    await admin.press('Отправить: 2 человека');
    expect(admin.last()).toContain('Рассылка началась');
    await broadcastDone();

    for (const id of [101, 102]) {
      const msg = h.tg.of(id).at(-1)!;
      expect(msg.text).toBe(TEXT);
      expect(msg.inline.flat()).toEqual([{ text: 'Открыть в MAX', url: 'https://max.ru/baram_max_bot?start=s_tg' }]);
    }
    expect(h.tg.of(103).some((m) => m.text === TEXT)).toBe(false);
    expect(h.tg.of(101).length).toBe(before + 1);
    expect(admin.last()).toContain('Рассылка закончилась');
    expect(admin.last()).toContain('Доставлено: 2 из 2');

    // Повторное нажатие старой кнопки не рассылает второй раз.
    await admin.press('Отправить: 2 человека');
    await broadcastDone();
    expect(h.tg.of(101).filter((m) => m.text === TEXT)).toHaveLength(1);
  });

  it('кнопку «Открыть в MAX» можно убрать; без бота в MAX её нет вовсе', async () => {
    await passenger(h, 101, 'Айгуль', '+79170000002');
    const admin = h.user(ADMIN_ID);
    await admin.text('/admin');
    await admin.press('📣 Рассылка');
    await admin.text('Завтра рейсов не будет: метель.');
    expect(admin.buttons().join('\n')).not.toContain('MAX');

    initApp({ ...app, maxBotUsername: 'baram_max_bot' });
    await admin.press('Изменить текст');
    await admin.text('Завтра рейсов не будет: метель.');
    await admin.press('✓ Кнопка «Открыть в MAX» под сообщением');
    expect(admin.buttons()).toContain('Добавить кнопку «Открыть в MAX»');
    await admin.press('Отправить: 1 человек');
    await broadcastDone();
    const msg = h.tg.of(101).at(-1)!;
    expect(msg.text).toBe('Завтра рейсов не будет: метель.');
    expect(msg.inline).toEqual([]);
  });

  it('не админ рассылку не запустит', async () => {
    const p = await passenger(h, 101, 'Айгуль', '+79170000002');
    await p.pressData('a:bc:go');
    expect(h.tg.answers.at(-1)?.text).toContain('только администратору');
  });
});
