### Барам — все тексты бота на русском.
### Правило: в коде текста нет, только ключи. Чтобы добавить татарский — скопировать файл в tt.ftl и перевести.
### Синтаксис: Project Fluent. { $name } — подстановка, <b>…</b> — жирный текст в Telegram.

## Общие кнопки

btn-back = ‹ Назад
btn-home = В начало
btn-yes = Да
btn-no = Нет
btn-fix = Исправить
btn-skip = Пропустить
btn-cancel = Отмена
btn-close = Закрыть
btn-open = Открыть
btn-navigator = 🧭 Навигатор
btn-complain = Пожаловаться
btn-photos-done = Готово
btn-send-for-review = ✅ Отправить на проверку
btn-approve = ✅ Одобрить
btn-reject = Отклонить
btn-request-photos = Запросить фото заново
btn-refresh = Обновить

## Общие сообщения

stale-button = Эта кнопка уже не работает. Откройте меню внизу экрана.
stale-button-max = Эта кнопка уже не работает. Отправьте /menu — меню придёт заново.
hint-use-buttons = Пожалуйста, нажмите одну из кнопок выше.
hint-text-length = Напишите от { $min } до { $max } символов.
error-generic = Что-то пошло не так. Попробуйте ещё раз или нажмите /start.
fallback = Я не понял сообщение. Выберите, что нужно, кнопкой внизу.
fallback-max = Я не понял сообщение. Выберите, что нужно, кнопкой под этим сообщением.
blocked-message = Ваш аккаунт заблокирован. Если это ошибка, свяжитесь с диспетчером.
your-id = Ваш Telegram ID: <code>{ $id }</code>
your-id-max = Ваш ID в боте (его вписывают в ADMIN_IDS): <code>{ $id }</code>
ask-what-to-fix = Что исправить?
done = Готово.
not-found = Не найдено. Возможно, это уже неактуально.
only-drivers = Это доступно водителям. Заполните анкету водителя.
only-admins = Это доступно только администратору.

## Главное меню

menu-title-passenger = Что нужно сделать?
menu-title-driver = Меню водителя. Что нужно сделать?
menu-find = 🚗 Найти поездку
menu-send-parcel = 📦 Посылка
menu-my-trips = 🔁 Мои поездки
menu-board = 📋 Доска
menu-help = ☎️ Помощь
menu-become-driver = 🚘 Я водитель
menu-to-driver = 🚘 Меню водителя
menu-post-trip = ➕ Выложить рейс
menu-driver-trips = 📋 Мои рейсы
menu-requests = 🔔 Заявки
menu-driver-data = 👤 Мои данные
menu-to-passenger = 🧍 Я пассажир
menu-admin = 🛠 Админ
menu-app = 📱 Приложение

## Регистрация

reg-intro =
    Здравствуйте! Это <b>«Барам»</b> — попутчики Буинск ⇄ Казань.

    🧍 <b>Пассажиру</b> — найти машину на нужный день и забронировать место. Нет подходящего рейса — оставить заявку, водители её увидят.
    🚘 <b>Водителю</b> — выкладывать рейсы и брать пассажиров из заявок.
reg-intro-ways =
    <b>Пользоваться можно как удобнее:</b>
    💬 <b>Прямо в этом чате</b> — большими кнопками внизу экрана.
    📱 <b>В приложении «Барам»</b> — кнопка «Барам» слева от поля ввода. Там всё то же самое, только в виде приложения.
    Брони и рейсы общие: начали в чате — можно продолжить в приложении, и наоборот.
reg-intro-ways-max =
    <b>Пользоваться можно как удобнее:</b>
    💬 <b>Прямо в этом чате</b> — кнопками под сообщениями.
    📱 <b>В приложении «Барам»</b> — кнопка «📱 Приложение» в меню. Там всё то же самое, только в виде приложения.
    Брони и рейсы общие: начали в чате — можно продолжить в приложении, и наоборот.
reg-intro-start = Сначала короткая регистрация здесь, в чате: согласие, имя и телефон. Это одна минута.
reg-consent =
    <b>Нужно ваше согласие на обработку персональных данных.</b> Боту нужны ваше имя, номер телефона, аккаунт в Telegram или MAX, адреса поездок, а для водителей ещё ФИО, данные и фото машины, реквизиты СБП. Их видят только участники вашей поездки и админы сервиса, хранятся они на серверах в России.

    Полный текст — /privacy. Согласие можно отозвать: напишите админу через «Помощь», и данные удалят.
reg-consent-yes = ✅ Согласен(на)
privacy-policy =
    <b>Политика обработки персональных данных</b>

    <b>Какие данные.</b> Имя, номер телефона, ID и имя пользователя в Telegram или MAX, адреса посадки и высадки, данные о ваших поездках и бронях. Для водителей — ещё ФИО, марка, год, цвет, госномер и фото машины, номер СБП и банк.

    <b>Зачем.</b> Чтобы соединять водителей и пассажиров, подтверждать брони, уведомлять о поездке и разбирать жалобы. Другие цели не используются.

    <b>Кто видит.</b> Пассажир до подтверждения брони видит имя, марку и цвет машины и цену. После «Принять» водитель и пассажир видят телефоны друг друга, а пассажир ещё и госномер. Админы сервиса видят анкеты и жалобы. Третьим лицам данные не передаются и не продаются.

    <b>Где хранятся.</b> На серверах в Российской Федерации. Фото машины, присланные в Telegram, хранятся в Telegram и передаются боту его средствами. Фото, присланные в MAX, бот хранит у себя — тоже на серверах в России.

    <b>Срок.</b> Пока вы пользуетесь сервисом. После отзыва согласия данные удаляются, кроме тех, что нужно сохранить по закону или для разбора жалобы.

    <b>Как отозвать согласие или удалить данные.</b> Напишите админу через «Помощь».
reg-welcome =
    Спасибо! Вы едете как пассажир или вы водитель?
reg-role-passenger = Я пассажир
reg-role-driver = Я водитель
reg-ask-name = Как вас зовут? Напишите имя.
reg-name-hint = Напишите, пожалуйста, имя буквами. Например: Айгуль.
reg-ask-phone =
    Приятно познакомиться, { $name }!

    Нужен ваш номер телефона, чтобы водитель и пассажир могли созвониться. Нажмите кнопку «Поделиться номером» внизу экрана.
reg-share-phone = 📱 Поделиться номером
reg-ask-phone-max =
    Приятно познакомиться, { $name }!

    Нужен ваш номер телефона, чтобы водитель и пассажир могли созвониться. Нажмите кнопку «Поделиться номером» под этим сообщением.
reg-phone-hint = Номер принимается только кнопкой «Поделиться номером» — она внизу экрана.
reg-phone-hint-max = Номер принимается только кнопкой «Поделиться номером» под этим сообщением.
reg-done-passenger =
    Готово, { $name }! Вот что где — кнопки внизу экрана:

    🚗 <b>Найти поездку</b> — выбрать день и забронировать место.
    📋 <b>Доска</b> — все рейсы и заявки на день.
    🔁 <b>Мои поездки</b> — ваши брони, можно повторить прошлую поездку.
    ☎️ <b>Помощь</b> — правила, жалоба диспетчеру, сохранённые адреса.
    🚘 <b>Я водитель</b> — анкета, если хотите сами возить людей.
reg-done-passenger-max =
    Готово, { $name }! Вот что где — кнопки под этим сообщением:

    🚗 <b>Найти поездку</b> — выбрать день и забронировать место.
    📋 <b>Доска</b> — все рейсы и заявки на день.
    🔁 <b>Мои поездки</b> — ваши брони, можно повторить прошлую поездку.
    ☎️ <b>Помощь</b> — правила, жалоба диспетчеру, сохранённые адреса.
    🚘 <b>Я водитель</b> — анкета, если хотите сами возить людей.

    Меню всегда можно вызвать командой /menu.
reg-done-app = 📱 То же самое есть в приложении — кнопка «Барам» слева от поля ввода.
reg-done-app-max = 📱 То же самое есть в приложении — кнопка «📱 Приложение» в меню.
reg-done-driver = Спасибо, { $name }! Теперь анкета водителя — 10 коротких вопросов. Админ проверит её, и вы сможете выкладывать рейсы.
reg-channel = 📢 Все рейсы на день собраны в канале: { $link }

## Анкета водителя

drv-ask-fullname = Напишите фамилию, имя и отчество — как в водительских правах.
drv-fullname-hint = Напишите фамилию и имя буквами. Например: Галиев Ильдар Ринатович.
drv-ask-car = Какая у вас машина? Выберите или напишите марку и модель.
drv-ask-year = В каком году выпущена машина? Напишите год, например 2019.
drv-year-hint = Напишите год четырьмя цифрами, например 2019.
drv-ask-color = Какого цвета машина? Выберите или напишите.
color-white = Белый
color-black = Чёрный
color-gray = Серый
color-silver = Серебристый
color-blue = Синий
color-red = Красный
drv-ask-plate = Напишите госномер машины. Например: А123ВС116.
drv-plate-hint = Не получилось разобрать номер. Напишите его как на табличке, например: А123ВС116.
drv-ask-seats = Сколько пассажиров помещается в машину?
drv-ask-child-seat = Есть ли у вас детское кресло?
drv-ask-photos =
    Пришлите 2–4 фото машины: спереди с номером, сбоку, салон.

    Отправляйте по одному фото.
drv-photos-next = Фото { $n } принято. Пришлите ещё одно.
drv-photos-more = Фото { $n } из { $max } принято. Пришлите ещё или нажмите «Готово».
drv-photos-hint = Пришлите фото машины — обычным фото, не файлом.
drv-ask-pay-phone = На какой номер пассажиры переводят предоплату за крупный багаж (СБП)?
drv-pay-same = Тот же: { $phone }
drv-pay-phone-hint = Напишите номер телефона, например +7 917 123-45-67.
drv-ask-bank = В каком банке этот номер? Выберите или напишите.
drv-summary =
    <b>Проверьте анкету</b>

    ФИО: { $fullName }
    Машина: { $car }, { $year }, { $color }
    Госномер: { $plate }
    Мест для пассажиров: { $seats }
    Детское кресло: { $childSeat }
    Фото машины: { $photos }
    Предоплата: { $payPhone }, { $payBank }
drv-field-fullName = ФИО
drv-field-car = Машина
drv-field-year = Год
drv-field-color = Цвет
drv-field-plate = Госномер
drv-field-seats = Места
drv-field-childSeat = Кресло
drv-field-photos = Фото
drv-field-payPhone = Номер СБП
drv-field-payBank = Банк
drv-form-sent = Анкета отправлена на проверку. Мы напишем, как только админ её посмотрит. Обычно это быстро.
drv-form-cancelled = Анкета не отправлена. Вернуться к ней можно кнопкой «Я водитель».
drv-photos-sent = Фото отправлены на проверку.

## Карточки: общие подписи

label-from = Откуда
label-to = Куда
label-status = Статус
label-reason = Причина
label-driver = Водитель
label-baggage = Багаж
label-pickup-point = Точка сбора
label-in-bot = В боте
label-privileges = Отметки
place-unknown = адрес не указан
village-mark = деревня, доплата по договорённости
badge-verified = ✅ Проверен
priv-priority = приоритет в поиске
passenger-unknown = Пассажир
seats-count = { $n ->
    [one] { $n } место
    [few] { $n } места
   *[many] { $n } мест
}
time-morning = утром
time-day = днём
time-evening = вечером
time-exact = точное время
time-any = в любое время
time-at = в { $time }
ptype-adult = взрослый
ptype-teen = подросток 14–17
ptype-child = ребёнок до 14
booking-rides = Едет
booking-booked-by = Оформил
mark-new-passenger = Новый пассажир
mark-reliable-passenger = Надёжный пассажир
rating-line = ★ { $avg } · { $n ->
    [one] { $n } оценка
    [few] { $n } оценки
   *[many] { $n } оценок
}
rating-none = оценок пока нет
label-rating = Рейтинг
label-passenger-rating = Оценка пассажира
mark-alone-teen = Подросток едет один
mark-alone-child = Ребёнок едет один
baggage-bag = только сумка или рюкзак
baggage-suitcase = чемодан или большая сумка
baggage-many = много багажа
child-seat-own = Ребёнок до 7 лет, кресло своё
child-seat-driver = Ребёнок до 7 лет, нужно кресло водителя
prepay-received = Предоплата за багаж получена
prepay-waiting = Ждём предоплату за багаж
phone-booking-title = По телефону · { $n ->
    [one] { $n } место
    [few] { $n } места
   *[many] { $n } мест
}
phone-booking-no-data = Без данных пассажира
booking-late-cancel-mark = Поздняя отмена
booking-status-pending_admin = ждёт подтверждения админа
booking-status-pending = ждёт ответа водителя
booking-status-accepted = водитель подтвердил
booking-status-confirmed = вы подтвердили поездку
booking-status-picked_up = в пути
booking-status-completed = завершена
booking-status-declined = водитель отказал
booking-status-cancelled = отменена
booking-status-no_show = пассажир не пришёл

## Карточка рейса

trip-seats = Свободно мест: { $free } из { $total }
trunk-free = Багажник свободен
trunk-half = Багажник занят наполовину
trunk-full = Багажник почти занят
trip-pickup-door = Забирает от дома и довозит до дома
trip-pickup-points = Забирает из своих точек: { $points }
trip-pickup-mixed = Смешанно: часть пути от дома, часть — из точек: { $points }
trip-villages-yes = Заезжает в деревни, доплата по договорённости
trip-villages-no = В деревни не заезжает
trip-child-seat-yes = Есть детское кресло
trip-child-seat-no = Нет детского кресла
trip-price = { $price } за место
trip-status-cancelled = Рейс отменён
trip-status-departed = Водитель в пути
trip-status-completed = Рейс завершён

## Анкета водителя: карточка и статусы

driver-seats = Мест для пассажиров: { $n }
driver-child-seat-yes = Есть детское кресло
driver-child-seat-no = Детского кресла нет
driver-pay = Предоплата: { $phone }, { $bank }
driver-status-pending = на проверке
driver-status-approved = проверен, можно выкладывать рейсы
driver-status-rejected = анкета отклонена
driver-status-photos_requested = нужны новые фото
driver-status-suspended = приостановлен админом

## Предоплата за крупный багаж

prepay-block =
    <b>Предоплата за крупный багаж — { $amount }</b>
    Переведите по СБП на номер { $phone } ({ $bank }), получатель — { $receiver }.

    ⚠️ Переводите только на номер из этой карточки. Водитель и админ никогда не просят перевести на другой номер. Если вас просят об этом — нажмите «Пожаловаться».

## Жалобы

complaint-kind-complaint = Жалоба
complaint-kind-wrong_person = Сел другой человек
complaint-status-new = новая
complaint-status-in_progress = в работе
complaint-status-resolved = решена
complaint-from = От кого
complaint-against = На кого
complaint-booking = Бронь

## Админ

adm-new-driver = <b>Новая анкета водителя</b>
adm-menu-title = <b>Админ</b>. Сверху — то, что ждёт вашего решения.
adm-menu-back = ‹ В меню админа
adm-none = нет
adm-drivers = Проверка водителей
adm-drivers-n = Ждут проверки: { $n }
adm-drivers-title = Анкеты водителей на проверке. Откройте анкету, чтобы посмотреть фото и данные.
adm-drivers-empty = Анкет на проверке нет.
adm-driver-approved = Водитель одобрен. Он получил сообщение и может выкладывать рейсы.
adm-driver-rejected = Анкета отклонена, водитель получил причину.
adm-driver-photos-requested = Водителю отправлена просьба прислать фото заново.
adm-driver-suspended = Водитель приостановлен.
adm-driver-suspend = Приостановить водителя
adm-driver-restore = Вернуть водителя в работу
adm-driver-form = Анкета водителя
adm-reject-ask = Почему отклоняете анкету? Выберите причину или напишите свою — водитель её увидит.
reject-reason-mismatch = Данные не совпадают
reject-reason-photo = Нечитаемое фото
reject-reason-other-car = Машина на фото не та
adm-reason-ask = Напишите причину. Её увидит человек, которого это касается.
adm-requests = Заявки без водителя
adm-requests-n = Заявки без водителя: { $n }
adm-requests-title = Заявки, которые никто не взял. Ближайшие по времени — сверху.
adm-requests-empty = Заявок без водителя нет.
adm-request-escalated = <b>Заявку никто не взял</b>
adm-request-candidates = Кому предложить:
adm-offer-to = Предложить:
adm-has-trip = есть рейс
adm-request-offered = Заявка отправлена водителю лично.
adm-request-close = Закрыть: водителя нет
adm-request-closed = Заявка закрыта, пассажир получил сообщение.
adm-complaints = Жалобы
adm-complaints-n = Открытые жалобы: { $n }
adm-complaints-title = Открытые жалобы. Срочные — сверху.
adm-complaints-empty = Открытых жалоб нет.
adm-complaint-take = Взять в работу
adm-complaint-note = Добавить заметку
adm-complaint-resolve = Решить и закрыть
adm-complaint-resolved = Жалоба закрыта.
adm-note-ask = Напишите заметку по жалобе. Её видят только админы.
adm-note-saved = Заметка сохранена.
adm-resolve-ask = Чем закончилось? Напишите решение — оно останется в истории.
adm-bookings = Брони на подтверждение
adm-bookings-n = Брони на подтверждение: { $n }
adm-bookings-title = <b>Брони пассажиров с ограничением</b>
adm-bookings-empty = Броней на подтверждение нет.
adm-booking-needs-approval = <b>Бронь ждёт вашего подтверждения</b>: у пассажира ограничение из-за поздних отмен или неявок.
adm-booking-allowed = Бронь разрешена и отправлена водителю.
adm-booking-rejected = Бронь отклонена, пассажир получил сообщение.
btn-allow = ✅ Разрешить
adm-users = Найти пользователя
adm-find-ask = Напишите телефон, имя или Telegram ID человека.
adm-find-results = Нашлись:
adm-find-none = Никого не нашлось.
adm-user-stats = Поездок: { $completed } · неявок: { $noShows } · поздних отмен: { $lateCancels }
adm-user-restriction = Ограничение
restriction-none = нет
restriction-admin_approval = бронь только с подтверждением админа
restriction-blocked = заблокирован
restriction-by-admin = решение админа
adm-user-limit = Бронь только через админа
adm-user-block = Заблокировать
adm-user-blocked = Пользователь заблокирован.
adm-user-free = Снять ограничения
adm-badge-grant = Выдать значок «Проверен»
adm-badge-revoke = Снять значок «Проверен»
adm-priority-grant = Выдать приоритет в поиске
adm-priority-revoke = Снять приоритет в поиске
adm-privilege-term = На какой срок выдать?
adm-term-30 = На 30 дней
adm-term-forever = Бессрочно
adm-settings = Настройки
adm-settings-title = <b>Настройки</b>. Нажмите на строку, чтобы изменить значение.
adm-setting-ask = { $name }. Напишите новое значение.
adm-setting-saved = Сохранено. { $name }: { $value }
adm-number-hint = Напишите целое число, например 30.
adm-channel-of = Канал { $route }
adm-travel-of = Время в пути { $route }, мин
adm-price-of = Цена { $route }
adm-channel-ask =
    Напишите адрес канала, например @baram_buinsk.

    Бот должен быть администратором канала с правом публиковать сообщения.
adm-channel-hint = Напишите адрес канала в виде @название или его числовой ID (начинается с -100).
adm-channel-off = Отключить канал
adm-channel-saved = Канал сохранён. Сводный пост появится после первого рейса.
adm-channel-disabled = Публикация в канал отключена.
adm-travel-ask = Сколько минут занимает дорога в одну сторону? Это защита от пересекающихся рейсов.
adm-price-ask =
    Цена места { $route } в рублях — одна в обе стороны и для всех водителей.

    Доплаты за деревни и багаж сюда не входят. Новая цена действует для рейсов, выложенных после изменения.
adm-price-hint = Напишите цену числом, от 100 до 10 000.
adm-price-saved = Цена { $route }: { $price } за место.
adm-villages = Деревни
adm-villages-title = Деревни и сёла направления
adm-villages-near = У города { $city }
adm-village-add = + Деревня у города { $city }
adm-village-ask = Напишите название деревни или села.
adm-village-added = Добавлено: { $name }.
bc-menu = 📣 Рассылка
bc-ask =
    Напишите текст рассылки. Его получат все, кто открывал бота в Telegram.

    Перед отправкой бот покажет, как сообщение будет выглядеть, и спросит ещё раз.
bc-people = { $n ->
    [one] { $n } человек
    [few] { $n } человека
   *[many] { $n } человек
}
bc-preview =
    <b>Проверьте рассылку</b>
    Получат: { bc-people } в Telegram. Ниже — текст так, как его увидят люди.
    ———
bc-btn-open-max = Открыть в MAX
bc-max-button-on = ✓ Кнопка «Открыть в MAX» под сообщением
bc-max-button-off = Добавить кнопку «Открыть в MAX»
bc-send = Отправить: { bc-people }
bc-edit = Изменить текст
bc-no-draft = Текст рассылки не найден. Нажмите «📣 Рассылка» и напишите его заново.
bc-busy = Рассылка уже идёт. Дождитесь сообщения о том, что она закончилась.
bc-started = Рассылка началась: { bc-people }. Когда все сообщения уйдут, придёт итог.
bc-done =
    <b>Рассылка закончилась</b>
    Доставлено: { $ok } из { $total }.
    Не доставлено: { $failed } — эти люди остановили бота или удалили аккаунт.
adm-stats = 📊 Статистика
adm-stats-title = 📊 Статистика { $period }
adm-stats-period-today = за сегодня
adm-stats-period-days = за { $days } дней
adm-stats-period-all = за всё время
adm-stats-today = Сегодня
adm-stats-7 = 7 дней
adm-stats-30 = 30 дней
adm-stats-all = Всё время
adm-stats-funnel =
    <b>Новые люди</b>
    👋 Нажали «Старт»: { $started }
    📝 Зарегистрировались: { $registered }{ $registeredPct }
    🎫 Забронировали поездку: { $booked }{ $bookedPct }
    ✅ Доехали: { $rode }{ $rodePct }
    🚘 Подали анкету водителя: { $drivers }
    Пока не зарегистрировались: { $left }
adm-stats-trips =
    <b>Поездки</b>
    Рейсов выложено: { $posted } · состоялось: { $completed } · отменено: { $cancelled }
    Броней: { $bookings } · доехали: { $bookingsCompleted } · отменили: { $bookingsCancelled } · не пришли: { $noShows }
    Довезли пассажиров: { $seats } · на сумму { $revenue }
    Заявок без рейса: { $requests } · взяли водители: { $requestsTaken }
adm-stats-people =
    <b>Люди</b>
    Писали боту за этот срок: { $active }
    Зарегистрировано всего: { $usersTotal }
    Водителей в работе: { $driversApproved } · ждут проверки: { $driversPending } · новых анкет: { $driverForms }
adm-stats-note = Проценты — от нажавших «Старт». Новые люди считаются по дню первого сообщения боту.
adm-sources = 📈 Откуда приходят
adm-sources-title = Откуда пришли люди за { $days } дней
adm-sources-title-all = Откуда пришли люди за всё время
adm-sources-empty = Пока никто не приходил.
adm-sources-30 = За 30 дней
adm-sources-all = За всё время
adm-sources-howto =
    <b>Как сделать ссылку с меткой</b>
    Добавьте к ссылке на бота <code>?start=s_</code> и короткий код латиницей, например { $example }
    Код — латиница, цифры, _ и -. Каждому другу, объявлению или паблику — свой код, и здесь будет видно, кто привёл людей.
src-none = Без метки
src-channel = Канал направления
src-driver = Рейс водителя { $name }
src-line = • { $label }: нажали «Старт» { $starts } · зарегистрировались { $users } · бронировали { $bookers } · броней { $bookings } · доехали { $completed }
adm-late-trip-cancel =
    ⚠️ <b>Водитель отменил рейс с бронями в последний момент</b>
    { $driver }, { $phone }
    { $route }, { $when }
    Броней отменено: { $n }

setting-trip_horizon_days = Рейсы вперёд, дней
setting-trips_per_side_per_day = Рейсов в одну сторону в день
setting-trip_duplicate_minutes = Дубль рейса, ± минут
setting-request_escalate_minutes = Заявка админу через, мин
setting-late_cancel_hours = Поздняя отмена, часов до выезда
setting-confirm_ask_hours = Спросить «Едете?» за, часов
setting-confirm_wait_minutes = Ждать ответа «Едете?», мин
setting-violations_limit = Отмен и неявок до ограничения
setting-violations_period_days = Период подсчёта нарушений, дней
setting-big_baggage_prepay = Предоплата за багаж, ₽
setting-prepay_deadline_hours = Предоплата не позже, часов до выезда
setting-search_flex_hours = Гибкий поиск, ± часов
setting-search_exact_minutes = Точное время, ± минут
setting-trip_autoclose_hours = Закрыть рейс без «Доехали» через, часов
setting-driver_late_cancel_hours = Поздняя отмена рейса водителем, часов
setting-rating_min_count = Показывать рейтинг всем с, оценок
setting-rating_alert_below = Сообщать админу, если рейтинг ниже
setting-parcel_open_limit = Открытых посылок у человека, не больше
setting-parcel_price_from = Подсказка цены посылки: от, ₽
setting-parcel_price_to = Подсказка цены посылки: до, ₽
setting-dispatcher_phone = Телефон диспетчера

## Дни и время

day-today = Сегодня
day-tomorrow = Завтра
hint-time = Напишите время цифрами, например 17:00.
action-not-available = Это действие уже недоступно.
prompt-cancelled = Хорошо, ничего не меняем.
cmd-start = Главное меню
cmd-find = Найти поездку
cmd-board = Доска: все рейсы и заявки
cmd-trips = Мои поездки
cmd-privacy = Политика данных
cmd-help = Помощь и связь с диспетчером
miniapp-button = Барам

## Водитель: выложить рейс

drv-approved = ✅ Анкета одобрена! Теперь можно выкладывать рейсы — кнопка «Выложить рейс».
drv-rejected =
    Анкета водителя отклонена.
    Причина: { $reason }

    Исправьте данные и отправьте анкету ещё раз.
drv-photos-requested = Админ просит прислать фото машины заново: спереди с номером, сбоку, салон.
drv-suspended =
    Ваша работа водителем приостановлена админом.
    Причина: { $reason }
btn-fill-again = Заполнить анкету заново
btn-send-photos = Отправить фото
btn-edit-form = Изменить анкету
drv-cannot-post-pending = Анкета ещё на проверке. Как только админ её одобрит, мы напишем — и можно будет выкладывать рейсы.
drv-cannot-post-rejected = Анкета отклонена. Откройте «Мои данные», исправьте и отправьте её заново.
drv-cannot-post-photos_requested = Админ попросил прислать фото машины заново. Откройте «Мои данные».
drv-cannot-post-suspended = Ваша работа водителем приостановлена админом. Свяжитесь с диспетчером.
trip-new-or-repeat = Выложить такой же рейс, как в прошлый раз, или новый?
btn-repeat-last = 🔁 Повторить: { $route }, { $time }
btn-new-trip = Новый рейс
trip-ask-route = <b>Куда едете?</b>
trip-ask-day = <b>В какой день?</b>
trip-ask-time = <b>Во сколько выезжаете?</b> Выберите или напишите время, например 17:30.
btn-same-as-last = Как в прошлый раз: { $value }
trip-ask-pickup = <b>Как забираете пассажиров?</b>
pickup-door = От дома до дома
pickup-points = Из своих точек
pickup-mixed = Смешанно
trip-ask-points = Напишите ваши точки сбора через запятую, до пяти. Например: ТЦ Мега, Горки, Автовокзал.
trip-points-hint = Напишите хотя бы одну точку. Несколько — через запятую.
trip-ask-villages = <b>Заезжаете в деревни?</b> Доплату обсуждаете с пассажиром лично.
villages-yes = Да, заезжаю
trip-ask-villages-which = В какие? Напишите через запятую.
villages-all = Во все по пути
trip-ask-seats = <b>Сколько свободных мест?</b>
trip-ask-trunk = <b>Что с багажником?</b>
trunk-btn-free = Свободен
trunk-btn-half = Наполовину занят
trunk-btn-full = Почти занят
trip-summary =
    <b>Проверьте рейс</b>

    { $route }
    { $when }
    { $pickup }
    { $villages }
    Свободных мест: { $seats }
    { $trunk }
    Цена: { $price } за место — одна для всех водителей
btn-publish = ✅ Выложить
trip-field-route = Направление
trip-field-day = День
trip-field-time = Время
trip-field-pickup = Как забираю
trip-field-villages = Деревни
trip-field-seats = Места
trip-field-trunk = Багажник
trip-problem-not_approved = Выкладывать рейсы можно после одобрения анкеты.
trip-problem-past = Это время уже прошло. Выберите время позже.
trip-problem-horizon = Так далеко вперёд рейс выложить нельзя. Выберите день ближе.
trip-problem-limit = В этот день у вас уже есть столько рейсов в эту сторону, сколько разрешено. Выберите другой день.
trip-problem-duplicate = У вас уже есть рейс в эту сторону почти в это же время. Отмените его в «Мои рейсы» или выберите другое время.
trip-problem-overlap = Этот рейс пересекается с другим вашим рейсом: между ними не хватает времени на дорогу. Выберите другое время.
trip-problem-seats = Мест больше, чем указано в анкете машины. Исправьте число мест.
trip-published = ✅ <b>Рейс выложен.</b> Пассажиры уже видят его в поиске.
trip-published-requests = { $n ->
    [one] На этот день есть { $n } заявка от пассажиров
    [few] На этот день есть { $n } заявки от пассажиров
   *[many] На этот день есть { $n } заявок от пассажиров
} — посмотрите в «Заявках».
trip-not-published = Рейс не выложен. Вернуться можно кнопкой «Выложить рейс».
btn-open-trip = Открыть рейс

## Поделиться рейсом в чате

trip-published-share = Ищете пассажиров в чатах попутчиков? Нажмите «Поделиться рейсом» — бот соберёт объявление со ссылкой, по ней бронируют без звонка.
btn-share-trip = 📣 Поделиться рейсом
share-not-available = Поделиться можно только выложенным рейсом со свободными местами.
share-pickup-door = Забираю от дома, довожу до дома
share-pickup-points = Забираю из точек: { $points }
share-pickup-mixed = Забираю от дома или из точек: { $points }
share-pickup-points-short = Забираю из своих точек — список в боте
share-villages = Заезжаю в деревни, доплата по договорённости
share-book = 📲 Забронировать место без звонка:
btn-share-phone = 📣 В чат — с телефоном
btn-share-nophone = 📣 В чат — без телефона
share-hint = 📣 <b>Объявление готово.</b> Перешлите его или скопируйте в любой чат — хоть в WhatsApp и VK, номер можно дописать. Кнопки ниже открывают выбор чата в Telegram — с вашим номером или без. Пассажир по ссылке попадёт сразу на этот рейс и забронирует место без звонка.
share-hint-max = 📣 <b>Объявление готово.</b> Перешлите его или скопируйте в любой чат — хоть в WhatsApp и VK, номер можно дописать. Кнопки ниже открывают выбор чата в MAX — с вашим номером или без. Пассажир по ссылке попадёт сразу на этот рейс и забронирует место без звонка.
share-title = 🚗 Еду { $route }
share-seats-price = Свободно: { $seats } · { $price } с человека
share-cta = 📲 Забронировать место — по ссылке выше
landing-trip-full = На этот рейс мест уже нет. Посмотрите другие рейсы или оставьте заявку.

## Водитель: мои рейсы и поездка

drv-trips-title = <b>Мои рейсы</b>. Нажмите на рейс, чтобы увидеть пассажиров.
drv-trips-empty = Рейсов пока нет. Выложите первый.
drv-trip-passengers = <b>Пассажиры по порядку объезда.</b> Нажмите на пассажира: адрес, звонок, «Забрал».
drv-trip-no-passengers = Пока никто не забронировал.
drv-trip-parcels = 📦 <b>Посылок в рейсе: { $n }.</b> Нажмите на посылку: адрес, телефоны, «Забрал» и «Передал».
phone-booking-short = По телефону
btn-departed = 🚗 Выехал
btn-arrived = 🏁 Доехали
btn-phone-booking = + Занято по телефону
btn-cancel-trip = Отменить рейс
btn-to-my-trips = ‹ Мои рейсы
btn-to-trip = ‹ К рейсу
drv-departed-toast = Пассажиры получили сообщение, что вы выехали.
drv-trip-completed = 🏁 Рейс завершён. Спасибо за поездку!
drv-cancel-trip-confirm = Отменить рейс? Все пассажиры получат сообщение об отмене.
btn-yes-cancel-trip = Да, отменить рейс
drv-trip-cancelled = Рейс отменён. Пассажиры получили сообщение.
drv-phone-booking-ask = Сколько мест заняли по телефону?
drv-phone-booking-done = Места убраны из поиска.
drv-phone-booking-failed = Не получилось: столько свободных мест уже нет.
btn-add-passenger-data = Добавить имя и телефон
phone-data-ask =
    Пришлите контакт пассажира: скрепка → Контакт.

    Или напишите имя и номер одним сообщением, например: Гульнара 89171234567.
phone-data-hint = Напишите имя и номер одним сообщением, например: Гульнара 89171234567.
phone-data-saved = Сохранено: { $name }, { $phone }.
drv-new-booking = <b>Новая бронь</b> · { $route }, { $when }
btn-accept = ✅ Принять
btn-decline = Отказать
drv-accepted-toast = Бронь принята. Пассажир получил ваши данные.
drv-declined-toast = Вы отказали. Место снова свободно.
btn-eta = { $n } мин
btn-picked-up = ✅ Забрал
btn-no-show = Не пришёл
btn-wrong-person = Сел другой человек
btn-prepay-received = Предоплата получена
btn-move-up = ⬆️ Выше в порядке объезда
btn-cancel-booking = Отменить бронь
btn-free-seats = Освободить места
drv-eta-toast = Пассажир получил сообщение.
drv-picked-up-toast = Отмечено: пассажир в машине.
drv-prepaid-toast = Отмечено. Пассажир получил подтверждение.
drv-wrong-person-toast = Сообщили заказчику и админу.
drv-no-show-confirm = Отметить, что { $name } не пришёл? Это останется в истории пассажира.
btn-yes-no-show = Да, не пришёл
drv-no-show-toast = Отмечено: пассажир не пришёл.
drv-cancel-booking-confirm = Отменить бронь ({ $name })? Пассажир получит сообщение.
btn-yes-cancel-booking = Да, отменить
drv-booking-cancelled-toast = Бронь отменена, место свободно.
drv-moved-up-toast = Порядок изменён.
drv-booking-cancelled = { $name } отменил бронь ({ $n ->
    [one] { $n } место
    [few] { $n } места
   *[many] { $n } мест
}) на { $when }. Место снова в поиске.
drv-booking-cancelled-late = ⚠️ <b>Поздняя отмена.</b> { $name } отменил бронь ({ $n ->
    [one] { $n } место
    [few] { $n } места
   *[many] { $n } мест
}) на { $when }. Место снова в поиске.
drv-passenger-confirmed = 👍 { $name } подтвердил поездку в { $when }.
drv-no-answer = { $name } не ответил на вопрос «Едете?». Позвоните: { $phone } — или подождите.
drv-no-prepay = От пассажира { $name } нет предоплаты за крупный багаж. До выезда меньше { $hours } ч — вы можете отменить эту бронь.

## Пассажир: поиск

search-ask-who = Кто едет?
who-self = Я сам
who-other = Другой человек
who-ask-name = Как зовут того, кто поедет? Напишите имя.
who-ask-phone = Телефон: { $name }. Напишите номер или пришлите контакт (скрепка → Контакт). Водитель будет звонить по нему.
who-phone-hint = Напишите номер телефона, например 89171234567, или пришлите контакт.
who-ask-type = Кто это?
who-type-adult = Взрослый
who-type-teen = Подросток 14–17 лет
who-type-child = Ребёнок до 14 лет
search-ask-route = Куда едете?
btn-as-last-time = Как в прошлый раз:
search-ask-from = Откуда вас забрать?
search-ask-to = Куда вас отвезти?
search-place-note = Выберите город или сохранённый адрес.
btn-village = Деревня или село
search-ask-village = Какая деревня? Если вашей нет в списке — напишите диспетчеру через «Помощь».
search-village-warning = ℹ️ За деревню может быть доплата. Уточните у водителя.
search-ask-address = { $city }. Откуда забрать? Напишите улицу и дом. Или пришлите геопозицию: скрепка → Геопозиция.
search-ask-address-to = { $city }. Куда отвезти? Напишите улицу и дом. Или пришлите геопозицию: скрепка → Геопозиция.
search-address-hint = Напишите адрес словами: улица и дом. Например: ул. Ленина, 12.
address-geo = точка на карте
search-ask-day = Когда едете?
search-ask-time = В какое время?
time-btn-morning = Утром
time-btn-day = Днём
time-btn-evening = Вечером
time-btn-exact = Точное время
time-btn-any = В любое время
search-ask-exact-time = Во сколько? Напишите время, например 17:00.
search-time-passed = Это время уже прошло. Выберите день и время заново.
search-ask-seats = Сколько вас?
search-ask-child = Едет ребёнок до 7 лет? По правилам ему нужно детское кресло.
child-own = Да, кресло своё
child-driver = Да, нужно кресло водителя
search-ask-baggage = Сколько багажа?
baggage-btn-bag = Только сумка или рюкзак
baggage-btn-suitcase = Чемодан или большая сумка
baggage-btn-many = Много багажа
search-ask-baggage-note = Коротко напишите, что везёте. За крупный багаж — предоплата { $amount } водителю переводом.
search-ask-comment = Комментарий водителю
search-comment-note = Например: «Подъезд 3, позвоните заранее». Можно пропустить.
search-pick = Выберите рейс. Не подошло — оставьте заявку, её увидят водители.
search-none = Оставьте заявку — её увидят все водители направления. Как только кто-то выложит рейс, мы напишем.
search-day-trips = { $n ->
    [one] { $n } рейс на этот день
    [few] { $n } рейса на этот день
   *[many] { $n } рейсов на этот день
}
search-day-empty = На этот день рейсов пока нет
search-next-day = Ближайшие рейсы — { $day }: { $n }.
btn-show-day = Показать: { $day }
trip-seats-free = { $n ->
    [one] { $n } место
    [few] { $n } места
   *[many] { $n } мест
}
card-title-booking = Проверьте и бронируйте
card-title-request = Заявка водителям
card-hint = Всё верно — нажмите зелёную кнопку. Что-то не так — поменяйте кнопками ниже.
card-baggage-bag = Сумка
card-baggage-suitcase = Чемодан
card-baggage-many = Много багажа
card-child-none = Без ребёнка
card-child-own = Своё кресло
card-child-driver = Кресло водителя
btn-book = ✅ Забронировать
btn-send-request = 📨 Отправить заявку
btn-comment-add = Комментарий
btn-comment-edit = Комментарий ✏️
btn-comment-remove = Убрать комментарий
btn-other-trip = 🔄 Другой рейс
btn-car-photos = 📷 Фото машины
search-no-driver-child-seat = У этого водителя нет детского кресла: возьмите своё или выберите другой рейс.
btn-leave-request = 🔔 Оставить заявку
search-ask-point = { $driver } забирает из своих точек. Где вам удобно сесть?
point-my-address = От моего адреса
summary-pay-note = { " " }— оплата водителю, наличными или переводом
summary-prepay-note = За крупный багаж — предоплата { $amount } водителю. Реквизиты придут после того, как водитель примет бронь.
search-cancelled = Поиск закрыт. Начать заново — кнопка «Найти поездку».
search-trip-gone = Этот рейс забронировать уже нельзя: места заняли, водитель уехал или отменил рейс. Давайте найдём другой — вот рейсы на тот же день.
landing-trip-title = <b>Рейс по ссылке</b>
landing-trip-unavailable = Этот рейс уже не забронировать: места заняли, водитель уехал или отменил рейс. Посмотрите другие рейсы — кнопка ниже.
landing-own-trip = Это ваш рейс. Так его увидит пассажир, открывший ссылку, — с кнопкой «Еду с ним».
btn-book-this-trip = 🚗 Еду с ним
btn-other-trips = 🔎 Другие рейсы
bk-fail-no_seats = В этом рейсе уже нет столько мест. Выберите другой рейс.
bk-fail-own_trip = Это ваш собственный рейс.
bk-fail-duplicate = Этот пассажир уже записан в этот рейс.
bk-fail-blocked = Бронирование недоступно. Свяжитесь с диспетчером.
bk-sent = ✅ <b>Заявка на бронь отправлена водителю.</b> Как только он подтвердит — мы напишем.
bk-sent-needs-admin = <b>Бронь отправлена на подтверждение диспетчеру</b>: у вас были поздние отмены или неявки. Мы напишем, когда её рассмотрят.
btn-need-return = 🔁 Нужно и обратно
save-address-offer = Запомнить адрес, чтобы в следующий раз выбрать его одной кнопкой?
save-address-ask-label = Как назвать этот адрес?
addr-label-home = Дом
addr-label-dorm = Общага
addr-label-work = Работа
addr-label-other = Другое
save-address-done = Сохранено: { $label } — { $address }.

## Пассажир: бронь и поездка

bk-accepted = ✅ <b>Водитель подтвердил бронь.</b>
bk-declined = Водитель не смог взять вас в рейс { $when }. Найдите другой рейс или оставьте заявку — кнопка «Найти поездку».
bk-declined-by-admin = Диспетчер отклонил бронь. Если это ошибка — напишите через «Помощь».
bk-cancelled-by-driver = Водитель отменил вашу бронь на { $when }. Найдите другой рейс — кнопка «Найти поездку».
trip-cancelled-for-passenger = ❌ <b>Водитель отменил рейс</b> { $route }, { $when }. Найдите другой рейс — кнопка «Найти поездку».
trip-cancelled-by-admin = Админ отменил ваш рейс { $when }.
bk-prepay-received = ✅ Водитель получил предоплату за багаж. Бронь подтверждена окончательно.
bk-prepay-reminder = Напоминаем: водитель ждёт предоплату за крупный багаж. Без неё он может отменить бронь.
btn-open-booking = Открыть поездку
ask-going = <b>Едете сегодня в { $time }?</b> { $route }
btn-yes-going = ✅ Да, еду
bk-confirmed-thanks = Спасибо! Водитель знает, что вы едете.
ride-driver-departed = 🚗 Водитель { $driver } выехал. Телефон: { $phone }
ride-eta = { $n ->
    [one] 🚗 Водитель будет примерно через { $n } минуту
    [few] 🚗 Водитель будет примерно через { $n } минуты
   *[many] 🚗 Водитель будет примерно через { $n } минут
}. Пожалуйста, будьте готовы. Телефон водителя: { $phone }
ride-picked-up-other = ✅ { $name } в машине: { $car }, { $plate }, водитель { $driver }, телефон { $phone }.
ride-arrived-self = 🏁 Поездка завершена. Спасибо, что едете с «Барам»!
ride-arrived-other = 🏁 { $name } доехал(а). Поездка завершена.
ride-no-show = Водитель отметил, что пассажир не пришёл на рейс { $when }. Если это ошибка — напишите через «Помощь».
ride-wrong-person = 🚨 Водитель сообщил: в машину сел не тот человек, которого вы записали ({ $name }, рейс { $when }). Свяжитесь с водителем или диспетчером.
complaint-wrong-person-text = Водитель сообщил: вместо пассажира «{ $name }» сел другой человек.
my-trips-title = <b>Мои поездки</b>. 🟢 — предстоящие, ▫️ — прошлые. Нажмите, чтобы открыть.
my-trips-empty = Поездок пока нет. Нажмите «Найти поездку».
btn-repeat = 🔁 Повторить
btn-reverse = ↩️ Обратно
btn-to-my-trips-passenger = ‹ Мои поездки
btn-keep-booking = Нет, оставить
bk-cancel-confirm = Отменить бронь? До выезда больше { $hours } ч — это свободная отмена.
bk-cancel-confirm-late = До выезда меньше { $hours } ч — это будет <b>поздняя отмена</b>. Она останется в вашей истории: после { $limit } поздних отмен или неявок за месяц бронь возможна только с подтверждением диспетчера. Отменить?
bk-cancelled-free = Бронь отменена. Водитель получил сообщение.
bk-cancelled-late = Бронь отменена. Это поздняя отмена — водитель получил срочное сообщение.
violations-count = Поздних отмен и неявок за месяц: { $n } из { $limit }.
violations-restricted = ⚠️ У вас накопились поздние отмены или неявки. Следующие брони будет подтверждать диспетчер.

## Заявки

request-short = Заявка
request-title = Ваша заявка
request-cancelled = Заявка отменена.
btn-cancel-request = Отменить заявку
request-status-open = ждёт водителя
request-status-taken = водитель найден
request-status-closed = закрыта
request-status-cancelled = отменена пассажиром
request-status-expired = время прошло
req-sent = { $minutes ->
    [one] 🔔 <b>Заявка отправлена водителям.</b> Если за { $minutes } минуту никто не возьмёт — передадим диспетчеру.
    [few] 🔔 <b>Заявка отправлена водителям.</b> Если за { $minutes } минуты никто не возьмёт — передадим диспетчеру.
   *[many] 🔔 <b>Заявка отправлена водителям.</b> Если за { $minutes } минут никто не возьмёт — передадим диспетчеру.
}
req-new-for-driver = 🔔 <b>Заявка от пассажира</b> — рейса на это время нет.
req-offer-from-admin = 🔔 <b>Диспетчер просит взять заявку</b>
btn-take-request = Беру
req-list-title = Заявки пассажиров
req-list-more = …и ещё { $n }. Возьмите что-то из списка или откройте «Заявки» позже.
req-list-empty = Заявок и посылок сейчас нет. Мы напишем, когда появится новая.
req-gone = Эту заявку уже взяли или отменили.
req-need-trip = Чтобы взять заявку, сначала выложите рейс на этот день в эту сторону. Потом нажмите «Обновить».
req-choose-trip = В какой рейс берёте пассажира?
req-into-trip = В рейс { $time } (свободно: { $free })
req-take-failed = Не получилось: в рейсе не хватает мест.
req-taken-driver = ✅ <b>Заявка ваша.</b> Пассажир добавлен в рейс и получил ваши данные.
req-taken = ✅ <b>Водитель взял вашу заявку.</b>
req-trip-appeared = 🚗 <b>Появился рейс на ваш день.</b> Ваша заявка ещё открыта.
btn-ride-with = Еду с ним
req-escalated-for-passenger = Пока никто из водителей не взял заявку. Передали её диспетчеру — он подберёт машину и напишет вам.
req-closed-no-driver = К сожалению, машину на это время найти не удалось. Посмотрите ближайшие рейсы — кнопка «Найти поездку».
req-expired = Время вашей заявки прошло, водитель не нашёлся. Создайте новую — кнопка «Найти поездку».

## Посылки

btn-send-parcel = ✅ Отправить водителям
btn-send-parcel-again = 📦 Отправить заново
btn-open-parcel = Открыть посылку
btn-cancel-parcel = Отменить посылку
btn-yes-cancel-parcel = Да, отменить
btn-keep-parcel = Нет, оставить
btn-parcel-price-deal = 🤝 Договоримся с водителем
btn-parcel-from-self = 🙋 Привезу водителю сам
btn-parcel-to-self = 🙋 Получатель заберёт сам
btn-parcel-edit-time = Время
btn-parcel-edit-size = Размер
btn-parcel-edit-contents = Что внутри
btn-parcel-edit-price = Цена
btn-parcel-edit-valuable = Ценное
btn-parcel-valuable-no = Нет, обычная посылка
btn-parcel-valuable-yes = 🔒 Да, есть
btn-take-parcel = Беру за { $price }
btn-take-parcel-deal = Беру, цену обсудим
btn-parcel-picked-up = 📥 Забрал посылку
btn-parcel-delivered = ✅ Передал получателю
btn-parcel-release = Не смогу отвезти
btn-yes-release-parcel = Да, отказаться
btn-parcel-returned = ↩️ Вернул отправителю

parcel-intro = Посылку отвезёт водитель, который едет по этому маршруту. Он сам решит, брать или нет.
parcel-ask-route = Куда отправить посылку?
parcel-ask-day = Когда отправить?
parcel-ask-time = В какое время удобно передать посылку водителю?
parcel-ask-size = Какого она размера?
parcel-size-small = ✉️ Маленькая: конверт, пакетик, документы
parcel-size-medium = 📦 Средняя: коробка до размера обувной, сумка до 5 кг
parcel-size-large = 🧳 Большая: как чемодан, до 20 кг
parcel-size-bulky = 🛋 Крупная: больше чемодана, не влезет целиком в багажник
parcel-size-btn-small = ✉️ Маленькая — конверт, пакетик
parcel-size-btn-medium = 📦 Средняя — коробка, сумка до 5 кг
parcel-size-btn-large = 🧳 Большая — как чемодан, до 20 кг
parcel-size-btn-bulky = 🛋 Крупная — больше чемодана
parcel-size-short-small = Маленькая
parcel-size-short-medium = Средняя
parcel-size-short-large = Большая
parcel-size-short-bulky = Крупная
parcel-ask-contents = Что внутри? Напишите коротко.
parcel-contents-note = Например: «банки с соленьями», «документы в конверте», «запчасть».
parcel-contents-note-bulky = Напишите, что это, и примерно размер и вес. Например: «холодильник, 150 см, 50 кг».
parcel-ask-valuable = Есть в посылке деньги, банковские карты, ключи, документы или лекарства?
parcel-valuable-note = Такую посылку увидят и возьмут только проверенные водители — со значком «Проверен». Их меньше, поэтому водителя, может быть, придётся подождать.
parcel-valuable-line = Деньги, карты, ключи, документы или лекарства — только для проверенных водителей
parcel-only-verified = В посылке деньги, ключи, документы или лекарства. Её берут только водители со значком «Проверен».
parcel-ask-from = Где водителю забрать посылку?
parcel-ask-to = Куда отвезти посылку?
parcel-ask-address-from = { $city }. Откуда забрать? Напишите улицу и дом или пришлите геопозицию: скрепка → Геопозиция. Можно привезти посылку водителю самому.
parcel-ask-address-to = { $city }. Куда отвезти? Напишите улицу и дом или пришлите геопозицию: скрепка → Геопозиция. Или получатель заберёт посылку у водителя сам.
parcel-from-self = отправитель привезёт к водителю
parcel-to-self = получатель заберёт у водителя
parcel-ask-recipient = Кто получит посылку?
parcel-recipient-other = Другой человек
parcel-recipient-self = Я сам
parcel-ask-recipient-name = Как зовут получателя? Напишите имя.
parcel-ask-recipient-phone = Телефон: { $name }. Напишите номер или пришлите контакт (скрепка → Контакт). Водитель позвонит по нему, когда приедет.
parcel-ask-price = Сколько готовы заплатить водителю?
parcel-price-note = Напишите сумму цифрами, например 300. Обычно за посылку берут { $from } – { $to }, за крупную — дороже. Или договоритесь о цене с водителем.
parcel-price-hint = Напишите сумму цифрами: от { $min } до { $max }. Или нажмите «Договоримся с водителем».
parcel-price-offer = { $price }, предложил отправитель
parcel-price-deal = цену обсудите с водителем
parcel-card-title = Посылка водителям
parcel-sender = Отправитель
parcel-recipient = Получатель
parcel-forbidden =
    🚫 <b>Нельзя отправлять:</b> алкоголь и сигареты, животных, оружие, горючее и всё, что запрещено законом.
    Водитель может попросить показать, что внутри. Нажимая «Отправить», вы подтверждаете, что запрещённого в посылке нет.
parcel-sent = 📦 <b>Посылка отправлена водителям.</b> Когда кто-то возьмёт её в свой рейс, пришлём его имя, машину и телефон.
parcel-cancelled = Посылка не отправлена. Начать заново — кнопка «📦 Посылка».
parcel-fail-limit = Открытых посылок у вас уже столько, сколько можно: { $n }. Новую можно отправить, когда одну из них возьмут или вы её отмените.
parcel-status-open = ждёт водителя
parcel-status-taken = водитель взял
parcel-status-picked_up = у водителя
parcel-status-delivered = передана
parcel-status-returned = вернули отправителю
parcel-status-cancelled = отменена
parcel-status-expired = время прошло

parcel-new-for-driver = 📦 <b>Посылка</b> по вашему направлению. Возьмёте в свой рейс?
parcel-list-title = Посылки
parcel-gone = Эту посылку уже взяли или отменили.
parcel-need-trip = Чтобы взять посылку, сначала выложите рейс на этот день в эту сторону. Потом нажмите «Обновить».
parcel-choose-trip = «{ $take }». В какой рейс берёте посылку?
parcel-into-trip = В рейс { $time }
parcel-take-failed = Не получилось: этот рейс уже не подходит.
parcel-taken-driver = ✅ <b>Посылка ваша.</b> Отправитель получил ваши имя, машину и телефон. Позвоните ему, чтобы договориться, где забрать.

parcel-taken = ✅ <b>Водитель взял вашу посылку</b> за цену, которую вы предложили. Позвоните ему, чтобы договориться, где и когда передать.
parcel-taken-deal = ✅ <b>Водитель взял вашу посылку.</b> Цену обсудите с ним по телефону — и заодно, где и когда передать.
parcel-picked-up = 📥 <b>Посылка у водителя.</b> { $driver }, { $phone }.
parcel-delivered = ✅ <b>Посылка доставлена.</b> { $route }. Спасибо, что отправляете с «Барам»!
parcel-released-by-driver = Водитель не сможет отвезти посылку в рейсе { $when }. Она снова видна другим водителям — пришлём, когда кто-то возьмёт.
parcel-released-trip-cancelled = Рейс { $when } отменён. Посылка снова видна другим водителям — пришлём, когда кто-то возьмёт.
parcel-released-not-picked = Водитель закрыл рейс { $when }, а посылку так и не забрал. Она снова видна другим водителям.
parcel-trip-cancelled-picked = ⚠️ Рейс отменён, а посылка уже у водителя. Свяжитесь с ним: { $driver }, { $phone }.
parcel-returned = ↩️ Водитель отметил, что вернул посылку вам: { $driver }, { $phone }. Если это не так — позвоните ему или напишите в «Помощь».
parcel-expired = Время вашей посылки прошло, водитель не нашёлся. Можно отправить её на другой день.
parcel-cancel-confirm = Отменить посылку? Водители её больше не увидят.
parcel-cancel-confirm-taken = Водитель уже взял посылку. Отменить? Мы сообщим ему, но лучше ещё и позвонить.
parcel-cancelled-done = Посылка отменена.

drv-parcel-cancelled = Отправитель { $name } отменил посылку ({ $route }).
drv-parcel-release-confirm = Отказаться от посылки? Отправителю сообщим, посылку увидят другие водители.
drv-parcel-picked-toast = Отметили: посылка у вас
drv-parcel-delivered-toast = Посылка передана. Спасибо!
drv-parcel-released-toast = Вы отказались от посылки
drv-parcel-returned-toast = Отметили: посылка возвращена
drv-parcel-held-after-cancel = ⚠️ Рейс отменён, а посылка уже у вас. Отвезите её получателю или верните отправителю ({ $name }, { $phone }) и отметьте в карточке посылки.
drv-parcels-held = 📥 <b>Посылок у вас из отменённых рейсов: { $n }.</b> Отвезите или верните и отметьте в карточке.

## Помощь, жалобы, сохранённое

help-text =
    <b>Барам — попутчики Буинск ⇄ Казань</b>

    • Пассажир находит рейс и бронирует место. Оплата — водителю, наличными или переводом.
    • Отмена больше чем за { $hours } ч до выезда — свободная. Позже — «поздняя отмена», она остаётся в истории.
    • Водитель публикует рейсы после проверки анкеты.

    Что-то пошло не так — нажмите «Пожаловаться», сообщение уйдёт диспетчеру.
help-dispatcher = ☎️ Диспетчер: { $phone }
help-app = 📱 Всё то же самое есть в приложении «Барам» — кнопка «Барам» слева от поля ввода. Брони и рейсы общие с чатом.
help-app-max = 📱 Всё то же самое есть в приложении «Барам» — кнопка «📱 Приложение» в меню. Брони и рейсы общие с чатом.
btn-saved = Мои адреса и люди
complaint-ask = Опишите, что случилось. Сообщение получит диспетчер.
complaint-sent = Спасибо, сообщение отправлено диспетчеру. Он свяжется с вами.
saved-addresses-title = Сохранённые адреса
saved-people-title = Сохранённые пассажиры
saved-empty = пока пусто

## Канал

channel-title = Рейсы на { $day }
channel-seats = { $n ->
    [one] { $n } место
    [few] { $n } места
   *[many] { $n } мест
}
channel-no-seats = мест нет
channel-villages = деревни
channel-child-seat = кресло
channel-empty = Рейсов на этот день пока нет.
channel-footer = Забронировать место — в боте, кнопка ниже.
channel-button = 🚗 Найти поездку
channel-book-link = забронировать

## Доска: все рейсы и заявки

board-title = Доска
board-tab-trips = Рейсы
board-tab-requests = Ищут попутку
board-tab-trips-title = Водители выложили рейсы
board-tab-requests-title = Пассажиры ищут машину
board-no-trips = На этот день рейсов пока нет. Оставьте заявку — водители её увидят.
board-no-requests = На этот день заявок нет.
board-page = Показаны { $from }–{ $to } из { $total }.
board-page-prev = Раньше
board-page-next = Дальше
board-privacy-note = <i>Телефоны и адреса пассажиров видит только водитель, который взял заявку.</i>
board-ride = Еду:
board-my-trip = Мой рейс
board-find = 🔎 Забронировать на этот день
board-open-app = 📱 Открыть в приложении
board-empty-directions = Направлений пока нет.

## Оценки после поездки

rate-ask-driver = Как вам поездка с водителем { $name }? Нажмите на звезду: первая — плохо, пятая — отлично.
rate-thanks = Спасибо за оценку: { $stars }
rate-comment-ask =
    Ваша оценка: { $stars }. Что было не так?

    Напишите коротко — это увидит только администратор «Барам», водитель не узнает, кто написал.
rate-thanks-bad = Спасибо, администратор разберётся. Такие оценки помогают нам следить за качеством поездок.
rate-already = Эта поездка уже оценена.
rate-yours = Ваша оценка водителю: { $stars }
btn-rate-driver = ⭐ Оценить водителя
drv-rate-ask = Оцените пассажиров — по желанию. Оценку увидят другие водители.
btn-rate-passenger = ⭐ Оценить: { $name }
drv-rate-passenger-ask = Как прошла поездка с пассажиром { $name }? Нажмите на звезду: первая — плохо, пятая — отлично.
rate-saved = Оценка сохранена: { $stars }
adm-driver-rating = Рейтинг водителя
adm-bad-ratings = Последние плохие оценки
adm-rating-no-comment = без комментария
adm-rating-low-driver =
    ⚠️ <b>Рейтинг водителя опустился ниже { $limit }</b>
    { $name }, { $phone }
    Сейчас: ★ { $avg } · оценок: { $n }
adm-rating-low-passenger =
    ⚠️ <b>Рейтинг пассажира опустился ниже { $limit }</b>
    { $name }, { $phone }
    Сейчас: ★ { $avg } · оценок: { $n }
adm-rating-bad =
    ⭐ <b>Плохая оценка водителю: { $stars } из 5</b>
    Водитель: { $driver }, { $phone }
    { $route }, { $when }
    Оценил: { $from }, { $fromPhone }
    💬 { $comment }
    Рейтинг водителя: ★ { $avg } · оценок: { $n }
