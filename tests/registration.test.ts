import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { getDriver } from '../src/services/drivers.js';
import { getUserByTg } from '../src/services/users.js';
import { ADMIN_ID, setup, type Harness } from './helpers.js';

let h: Harness;
beforeEach(async () => {
  h = await setup();
});
afterEach(() => h.close());

describe('регистрация', () => {
  it('пассажир: регистрация по «Мои поездки» — согласие → имя → телефон кнопкой → меню, роль не спрашиваем', async () => {
    const u = h.user(101);
    await u.text('/start');
    expect(await getUserByTg(101)).toBeUndefined(); // «Старт» больше не начинает регистрацию
    await u.text('🔁 Мои поездки');
    expect(u.last()).toContain('Здесь будут ваши брони и заявки');
    expect(u.last()).toContain('согласие на обработку персональных данных');
    await u.press('Согласен');
    expect(u.last()).toContain('Как вас зовут?');
    await u.text('айгуль');
    expect(u.last()).toContain('Айгуль');
    expect(u.menu()).toEqual(['📱 Поделиться номером']);

    // Номер текстом не принимается — только кнопкой.
    await u.text('+79171234567');
    expect(u.last()).toContain('только кнопкой');
    expect(await getUserByTg(101)).toBeUndefined();

    // Чужой контакт тоже не подходит.
    await u.contact('+79170000000', { own: false });
    expect(await getUserByTg(101)).toBeUndefined();

    await u.contact('89171234567');
    const user = await getUserByTg(101);
    expect(user).toMatchObject({ name: 'Айгуль', phone: '+79171234567', activeRole: 'passenger' });
    expect(u.last()).toContain('Вот что где');
    expect(u.menu()).toEqual(['🚗 Найти поездку', '📦 Посылка', '🔁 Мои поездки', '📋 Доска', '☎️ Помощь', '🚘 Я водитель']);
  });

  it('первое сообщение объясняет сервис, а про приложение говорит, только когда оно включено', async () => {
    const u = h.user(102);
    await u.text('/start');
    const hello = u.all();
    expect(hello).toContain('попутчики Буинск ⇄ Казань');
    expect(hello).toContain('Регистрироваться не нужно, пока не решите ехать');
    expect(hello).not.toContain('В приложении «Барам»');

    app.miniappUrl = 'https://baram.example.ru/app';
    try {
      const v = h.user(103);
      await v.text('/start');
      expect(v.all()).toContain('Прямо в этом чате');
      expect(v.all()).toContain('В приложении «Барам»');
      await v.text('🔁 Мои поездки');
      await v.press('Согласен');
      await v.text('Айгуль');
      await v.contact('89171234568');
      expect(v.last()).toContain('Вот что где');
      expect(v.last()).toContain('есть в приложении');
      await v.text('☎️ Помощь');
      expect(v.last()).toContain('есть в приложении «Барам»');
    } finally {
      app.miniappUrl = undefined;
    }
  });

  it('без согласия дальше не пускает; политика доступна командой /privacy', async () => {
    const u = h.user(104);
    await u.text('/start');
    await u.text('📦 Посылка');
    expect(u.last()).toContain('Чтобы отправить посылку');
    await u.text('/privacy');
    expect(u.last()).toContain('Политика обработки персональных данных');
    expect(await getUserByTg(104)).toBeUndefined();
    await u.text('📦 Посылка');
    await u.press('Согласен');
    expect(u.last()).toContain('Как вас зовут?');
  });

  it('водитель: после регистрации короткая анкета — ФИО, машина, цвет, номер, фото — и она уходит админу', async () => {
    const d = h.user(202);
    const admin = h.user(ADMIN_ID);
    await d.text('/start');
    await d.text('🚘 Я водитель');
    await d.press('Согласен');
    await d.text('Ильдар');
    await d.contact('+79170001122');
    expect(d.all()).toContain('короткая анкета водителя');
    expect(d.last()).toContain('как в водительских правах');
    await d.text('Галиев Ильдар Ринатович');
    await d.press('Lada Largus');
    await d.press('Белый');
    await d.text('а123вс 116');
    expect(d.last()).toContain('2–4 фото вашей машины');
    expect(d.last()).toContain('Номер в кадре не обязателен');
    await d.photo('p1');
    expect(d.buttons()).not.toContain('Готово');
    await d.photo('p2');
    await d.press('Готово');
    // Год, места, кресло и реквизиты в анкете больше не спрашиваем.
    expect(d.last()).toContain('Проверьте анкету');
    expect(d.last()).toContain('А123ВС116');
    expect(d.last()).not.toContain('Предоплата');

    // «Исправить» меняет одно поле и возвращает к итогу.
    await d.press('Исправить');
    expect(d.buttons()).toEqual(expect.arrayContaining(['ФИО', 'Машина', 'Цвет', 'Госномер', 'Фото']));
    for (const gone of ['Год', 'Места', 'Кресло', 'Номер СБП', 'Банк']) expect(d.buttons()).not.toContain(gone);
    await d.press('Цвет');
    await d.press('Серый');
    expect(d.last()).toContain('Lada Largus, Серый');

    await d.press('Отправить на проверку');
    const driver = await getDriver((await getUserByTg(202))!.id);
    expect(driver).toMatchObject({
      status: 'pending',
      plate: 'А123ВС116',
      carColor: 'Серый',
      carPhotos: ['p1', 'p2'],
      carYear: null,
      seats: null,
      childSeat: null,
      payPhone: null,
    });
    expect(d.last()).toContain('Анкета отправлена на проверку');
    expect(admin.all()).toContain('Новая анкета водителя');
    expect(admin.buttons()).toEqual(['✅ Одобрить', 'Отклонить', 'Запросить фото заново']);
  });

  it('«Назад» возвращает на предыдущий вопрос анкеты', async () => {
    const d = h.user(203);
    await d.text('/start');
    await d.text('🚘 Я водитель');
    await d.press('Согласен');
    await d.text('Рамиль');
    await d.contact('+79170001133');
    await d.text('Сафин Рамиль');
    await d.press('Kia Rio');
    expect(d.last()).toContain('Какого цвета машина?');
    await d.press('Назад');
    expect(d.last()).toContain('Какая у вас машина?');
    await d.press('Назад');
    expect(d.last()).toContain('как в водительских правах');
  });

  it('водитель после отправки открывает анкету готовой и меняет одно поле', async () => {
    const d = h.user(204);
    const admin = h.user(ADMIN_ID);
    await d.text('/start');
    await d.text('🚘 Я водитель');
    await d.press('Согласен');
    await d.text('Ильдар');
    await d.contact('+79170001155');
    await d.text('Галиев Ильдар Ринатович');
    await d.press('Lada Largus');
    await d.press('Белый');
    await d.text('а123вс 116');
    await d.photo('p1');
    await d.photo('p2');
    await d.press('Готово');
    await d.press('Отправить на проверку');

    await d.text('👤 Мои данные');
    await d.press('Изменить анкету');
    expect(d.last()).toContain('Проверьте анкету');
    expect(d.last()).toContain('А123ВС116');
    await d.press('Исправить');
    await d.press('Госномер');
    await d.text('В456ОР116');
    await d.press('Отправить на проверку');
    const driver = await getDriver((await getUserByTg(204))!.id);
    expect(driver).toMatchObject({ status: 'pending', carPhotos: ['p1', 'p2'], plate: 'В456ОР116' });
    expect(admin.all()).toContain('Новая анкета водителя');
  });
});
