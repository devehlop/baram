import {
  bigint,
  boolean,
  customType,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

export type Role = 'passenger' | 'driver';
export type Restriction = 'none' | 'admin_approval' | 'blocked';
export type DriverStatus = 'pending' | 'approved' | 'rejected' | 'photos_requested' | 'suspended';
export type PrivilegeKind = 'verified_badge' | 'priority';
export type Side = 'a' | 'b';
export type LocalityKind = 'city' | 'village';
export type PickupMode = 'door' | 'points' | 'mixed';
export type Trunk = 'free' | 'half' | 'full';
export type TripStatus = 'published' | 'departed' | 'completed' | 'cancelled';
export type PassengerType = 'adult' | 'teen' | 'child';
export type ChildSeat = 'none' | 'own' | 'driver';
export type Baggage = 'bag' | 'suitcase' | 'many';
export type BookingSource = 'bot' | 'phone' | 'request';
export type BookingStatus =
  | 'pending_admin' // ждёт подтверждения админа (пассажир с ограничением)
  | 'pending' // ждёт ответа водителя
  | 'accepted' // водитель принял
  | 'confirmed' // пассажир ответил «Да, еду»
  | 'picked_up' // в машине
  | 'completed'
  | 'declined' // водитель или админ отказал
  | 'cancelled'
  | 'no_show';
export type CancelledBy = 'passenger' | 'driver' | 'admin';
export type TimeKind = 'morning' | 'day' | 'evening' | 'exact';
export type RequestStatus = 'open' | 'taken' | 'closed' | 'cancelled' | 'expired';
/** Посылка: размер, когда удобно отправить (плюс «любое время») и где она сейчас. */
export type ParcelSize = 'small' | 'medium' | 'large' | 'bulky';
export type ParcelTimeKind = TimeKind | 'any';
export type ParcelStatus =
  | 'open' // ждёт водителя
  | 'taken' // водитель взял в свой рейс
  | 'picked_up' // посылка у водителя
  | 'delivered' // передана получателю
  | 'returned' // рейс отменён, водитель вернул посылку отправителю
  | 'cancelled'
  | 'expired'; // время прошло, никто не взял
export type ComplaintKind = 'complaint' | 'wrong_person';
export type ComplaintStatus = 'new' | 'in_progress' | 'resolved';
/** Кого оценивают: водителя (оценивает пассажир) или пассажира (оценивает водитель). */
export type RatingTarget = 'driver' | 'passenger';

/** Все пользователи бота. Имя вводится вручную, телефон — только кнопкой «Поделиться номером». */
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  telegramId: bigint('telegram_id', { mode: 'number' }).notNull().unique(),
  username: text('username'),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  activeRole: text('active_role').$type<Role>().notNull().default('passenger'),
  restriction: text('restriction').$type<Restriction>().notNull().default('none'),
  restrictionReason: text('restriction_reason'),
  /** Откуда пришёл человек: метка из ссылки t.me/<бот>?start=… при первом запуске. Не перезаписывается. */
  source: text('source'),
  createdAt: ts('created_at').notNull().defaultNow(),
});

/**
 * Все, кто хоть раз написал боту, даже без регистрации: так видно, сколько человек нажали «Старт».
 * Строка появляется при первом сообщении или нажатии кнопки, lastSeenAt обновляется при каждом.
 */
export const visitors = pgTable(
  'visitors',
  {
    telegramId: bigint('telegram_id', { mode: 'number' }).primaryKey(),
    /**
     * Метка из ссылки, в том же виде, что users.source: с первого касания, а если тогда метки не было —
     * с первой ссылки с меткой. Дальше не перезаписывается. При регистрации переходит в users.source.
     */
    source: text('source'),
    firstSeenAt: ts('first_seen_at').notNull().defaultNow(),
    lastSeenAt: ts('last_seen_at').notNull().defaultNow(),
    /** Когда впервые нажал то, для чего нужна регистрация: «Забронировать», заявку, посылку, «Я водитель». */
    regStartedAt: ts('reg_started_at'),
  },
  (t) => [index('visitors_first_seen').on(t.firstSeenAt), index('visitors_last_seen').on(t.lastSeenAt)],
);

/** Анкета водителя. Без статуса approved рейсы не публикуются. */
export const drivers = pgTable('drivers', {
  userId: integer('user_id')
    .primaryKey()
    .references(() => users.id),
  fullName: text('full_name').notNull(),
  car: text('car').notNull(),
  /** Год, места и кресло в анкете больше не спрашиваем; null — водитель не указывал. */
  carYear: integer('car_year'),
  carColor: text('car_color').notNull(),
  plate: text('plate').notNull(),
  seats: integer('seats'),
  /** null — ещё не спрашивали: спросим при первом рейсе. Для поиска null = кресла нет. */
  childSeat: boolean('child_seat'),
  carPhotos: jsonb('car_photos').$type<string[]>().notNull().default([]),
  /** Реквизиты для предоплаты: спрашиваем, когда впервые понадобятся, не в анкете. */
  payPhone: text('pay_phone'),
  payBank: text('pay_bank'),
  status: text('status').$type<DriverStatus>().notNull().default('pending'),
  rejectReason: text('reject_reason'),
  reviewedBy: integer('reviewed_by').references(() => users.id),
  reviewedAt: ts('reviewed_at'),
  createdAt: ts('created_at').notNull().defaultNow(),
  updatedAt: ts('updated_at').notNull().defaultNow(),
});

/** Ручные привилегии водителя: значок «Проверен», приоритет в поиске. */
export const privileges = pgTable(
  'privileges',
  {
    id: serial('id').primaryKey(),
    driverId: integer('driver_id')
      .notNull()
      .references(() => users.id),
    kind: text('kind').$type<PrivilegeKind>().notNull(),
    until: ts('until'),
    grantedBy: integer('granted_by').references(() => users.id),
    createdAt: ts('created_at').notNull().defaultNow(),
  },
  (t) => [uniqueIndex('privileges_driver_kind').on(t.driverId, t.kind)],
);

/** Направление: город A ⇄ город B. Новые города добавляются строкой, а не кодом. */
export const directions = pgTable('directions', {
  id: serial('id').primaryKey(),
  cityA: text('city_a').notNull(),
  cityB: text('city_b').notNull(),
  travelMinutes: integer('travel_minutes').notNull().default(120),
  /** Цена места в одну сторону, ₽. Одна на обе стороны, ставит админ; водитель её не меняет. */
  price: integer('price').notNull().default(800),
  channelId: text('channel_id'),
  active: boolean('active').notNull().default(true),
});

/** Города и деревни направления. side — к какому концу направления относится. */
export const localities = pgTable(
  'localities',
  {
    id: serial('id').primaryKey(),
    directionId: integer('direction_id')
      .notNull()
      .references(() => directions.id),
    name: text('name').notNull(),
    kind: text('kind').$type<LocalityKind>().notNull(),
    side: text('side').$type<Side>().notNull(),
    active: boolean('active').notNull().default(true),
  },
  (t) => [index('localities_direction').on(t.directionId)],
);

export const driverDirections = pgTable(
  'driver_directions',
  {
    driverId: integer('driver_id')
      .notNull()
      .references(() => users.id),
    directionId: integer('direction_id')
      .notNull()
      .references(() => directions.id),
  },
  (t) => [primaryKey({ columns: [t.driverId, t.directionId] })],
);

/** Рейс водителя. fromSide = 'a' значит «из города A в город B». */
export const trips = pgTable(
  'trips',
  {
    id: serial('id').primaryKey(),
    driverId: integer('driver_id')
      .notNull()
      .references(() => users.id),
    directionId: integer('direction_id')
      .notNull()
      .references(() => directions.id),
    fromSide: text('from_side').$type<Side>().notNull(),
    departsAt: ts('departs_at').notNull(),
    pickupMode: text('pickup_mode').$type<PickupMode>().notNull(),
    pickupPoints: jsonb('pickup_points').$type<string[]>().notNull().default([]),
    villages: boolean('villages').notNull().default(false),
    villagesNote: text('villages_note'),
    seatsTotal: integer('seats_total').notNull(),
    seatsFree: integer('seats_free').notNull(),
    trunk: text('trunk').$type<Trunk>().notNull(),
    price: integer('price').notNull(),
    status: text('status').$type<TripStatus>().notNull().default('published'),
    createdAt: ts('created_at').notNull().defaultNow(),
    departedAt: ts('departed_at'),
    completedAt: ts('completed_at'),
    cancelledAt: ts('cancelled_at'),
  },
  (t) => [
    index('trips_search').on(t.directionId, t.fromSide, t.departsAt),
    index('trips_driver').on(t.driverId, t.departsAt),
  ],
);

/** Бронь. Заказчик (bookedBy) и пассажир — разные люди, если поездку оформили за другого. */
export const bookings = pgTable(
  'bookings',
  {
    id: serial('id').primaryKey(),
    tripId: integer('trip_id')
      .notNull()
      .references(() => trips.id),
    bookedBy: integer('booked_by').references(() => users.id),
    passengerUserId: integer('passenger_user_id').references(() => users.id),
    passengerName: text('passenger_name'),
    passengerPhone: text('passenger_phone'),
    passengerType: text('passenger_type').$type<PassengerType>().notNull().default('adult'),
    source: text('source').$type<BookingSource>().notNull().default('bot'),
    requestId: integer('request_id'),
    fromLocalityId: integer('from_locality_id').references(() => localities.id),
    fromAddress: text('from_address'),
    fromLat: doublePrecision('from_lat'),
    fromLon: doublePrecision('from_lon'),
    toLocalityId: integer('to_locality_id').references(() => localities.id),
    toAddress: text('to_address'),
    toLat: doublePrecision('to_lat'),
    toLon: doublePrecision('to_lon'),
    pickupPoint: text('pickup_point'),
    seats: integer('seats').notNull(),
    childSeat: text('child_seat').$type<ChildSeat>().notNull().default('none'),
    baggage: text('baggage').$type<Baggage>().notNull().default('bag'),
    baggageNote: text('baggage_note'),
    comment: text('comment'),
    price: integer('price').notNull().default(0),
    prepayRequired: boolean('prepay_required').notNull().default(false),
    prepayReceivedAt: ts('prepay_received_at'),
    status: text('status').$type<BookingStatus>().notNull().default('pending'),
    cancelledBy: text('cancelled_by').$type<CancelledBy>(),
    lateCancel: boolean('late_cancel').notNull().default(false),
    pickupOrder: integer('pickup_order').notNull().default(0),
    createdAt: ts('created_at').notNull().defaultNow(),
    acceptedAt: ts('accepted_at'),
    askSentAt: ts('ask_sent_at'),
    confirmedAt: ts('confirmed_at'),
    noAnswerNotifiedAt: ts('no_answer_notified_at'),
    prepayWarnedAt: ts('prepay_warned_at'),
    pickedUpAt: ts('picked_up_at'),
    completedAt: ts('completed_at'),
    cancelledAt: ts('cancelled_at'),
  },
  (t) => [index('bookings_trip').on(t.tripId), index('bookings_booked_by').on(t.bookedBy)],
);

export const savedAddresses = pgTable(
  'saved_addresses',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id),
    label: text('label').notNull(),
    localityId: integer('locality_id')
      .notNull()
      .references(() => localities.id),
    address: text('address').notNull(),
    lat: doublePrecision('lat'),
    lon: doublePrecision('lon'),
    createdAt: ts('created_at').notNull().defaultNow(),
  },
  (t) => [index('saved_addresses_user').on(t.userId)],
);

export const savedPassengers = pgTable(
  'saved_passengers',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    type: text('type').$type<PassengerType>().notNull().default('adult'),
    createdAt: ts('created_at').notNull().defaultNow(),
  },
  (t) => [index('saved_passengers_user').on(t.userId)],
);

/** Заявка пассажира, когда подходящего рейса нет. */
export const requests = pgTable(
  'requests',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id),
    directionId: integer('direction_id')
      .notNull()
      .references(() => directions.id),
    fromSide: text('from_side').$type<Side>().notNull(),
    day: text('day').notNull(), // YYYY-MM-DD в часовом поясе приложения
    timeKind: text('time_kind').$type<TimeKind>().notNull(),
    exactMinutes: integer('exact_minutes'),
    windowFrom: ts('window_from').notNull(),
    windowTo: ts('window_to').notNull(),
    passengerName: text('passenger_name').notNull(),
    passengerPhone: text('passenger_phone').notNull(),
    passengerType: text('passenger_type').$type<PassengerType>().notNull().default('adult'),
    fromLocalityId: integer('from_locality_id')
      .notNull()
      .references(() => localities.id),
    fromAddress: text('from_address').notNull(),
    fromLat: doublePrecision('from_lat'),
    fromLon: doublePrecision('from_lon'),
    toLocalityId: integer('to_locality_id')
      .notNull()
      .references(() => localities.id),
    toAddress: text('to_address').notNull(),
    toLat: doublePrecision('to_lat'),
    toLon: doublePrecision('to_lon'),
    seats: integer('seats').notNull(),
    childSeat: text('child_seat').$type<ChildSeat>().notNull().default('none'),
    baggage: text('baggage').$type<Baggage>().notNull().default('bag'),
    baggageNote: text('baggage_note'),
    comment: text('comment'),
    status: text('status').$type<RequestStatus>().notNull().default('open'),
    takenBy: integer('taken_by').references(() => users.id),
    bookingId: integer('booking_id'),
    escalatedAt: ts('escalated_at'),
    createdAt: ts('created_at').notNull().defaultNow(),
    closedAt: ts('closed_at'),
  },
  (t) => [index('requests_open').on(t.status, t.directionId)],
);

/**
 * Посылка: человек оставляет заявку, водитель направления берёт её в свой рейс.
 * Цену отправитель предлагает сам или оставляет «договоримся» (price = null).
 * Адрес пустой — посылку привезут водителю (откуда) или получатель заберёт сам (куда).
 */
export const parcels = pgTable(
  'parcels',
  {
    id: serial('id').primaryKey(),
    senderId: integer('sender_id')
      .notNull()
      .references(() => users.id),
    directionId: integer('direction_id')
      .notNull()
      .references(() => directions.id),
    fromSide: text('from_side').$type<Side>().notNull(),
    day: text('day').notNull(), // YYYY-MM-DD в часовом поясе приложения
    timeKind: text('time_kind').$type<ParcelTimeKind>().notNull(),
    exactMinutes: integer('exact_minutes'),
    windowFrom: ts('window_from').notNull(),
    windowTo: ts('window_to').notNull(),
    size: text('size').$type<ParcelSize>().notNull(),
    contents: text('contents').notNull(),
    /** Деньги, карты, ключи, документы или лекарства: видят и берут только водители со значком «Проверен». */
    valuable: boolean('valuable').notNull().default(false),
    fromLocalityId: integer('from_locality_id')
      .notNull()
      .references(() => localities.id),
    fromAddress: text('from_address'),
    fromLat: doublePrecision('from_lat'),
    fromLon: doublePrecision('from_lon'),
    toLocalityId: integer('to_locality_id')
      .notNull()
      .references(() => localities.id),
    toAddress: text('to_address'),
    toLat: doublePrecision('to_lat'),
    toLon: doublePrecision('to_lon'),
    recipientName: text('recipient_name').notNull(),
    recipientPhone: text('recipient_phone').notNull(),
    price: integer('price'),
    status: text('status').$type<ParcelStatus>().notNull().default('open'),
    driverId: integer('driver_id').references(() => users.id),
    tripId: integer('trip_id').references(() => trips.id),
    createdAt: ts('created_at').notNull().defaultNow(),
    takenAt: ts('taken_at'),
    pickedUpAt: ts('picked_up_at'),
    deliveredAt: ts('delivered_at'),
    closedAt: ts('closed_at'),
  },
  (t) => [
    index('parcels_open').on(t.status, t.directionId),
    index('parcels_trip').on(t.tripId),
    index('parcels_sender').on(t.senderId),
  ],
);

/**
 * Оценка после поездки: 1–5 звёзд. Одна на бронь и сторону.
 * Пассажира оценивает водитель, оценка привязана к заказчику брони.
 */
export const ratings = pgTable(
  'ratings',
  {
    id: serial('id').primaryKey(),
    bookingId: integer('booking_id')
      .notNull()
      .references(() => bookings.id),
    target: text('target').$type<RatingTarget>().notNull(),
    fromUserId: integer('from_user_id')
      .notNull()
      .references(() => users.id),
    toUserId: integer('to_user_id')
      .notNull()
      .references(() => users.id),
    stars: integer('stars').notNull(),
    /** Что было не так — видит только админ. */
    comment: text('comment'),
    createdAt: ts('created_at').notNull().defaultNow(),
  },
  (t) => [uniqueIndex('ratings_booking_target').on(t.bookingId, t.target), index('ratings_to').on(t.toUserId, t.target)],
);

export const complaints = pgTable(
  'complaints',
  {
    id: serial('id').primaryKey(),
    fromUserId: integer('from_user_id')
      .notNull()
      .references(() => users.id),
    againstUserId: integer('against_user_id').references(() => users.id),
    bookingId: integer('booking_id').references(() => bookings.id),
    kind: text('kind').$type<ComplaintKind>().notNull().default('complaint'),
    text: text('text').notNull(),
    status: text('status').$type<ComplaintStatus>().notNull().default('new'),
    note: text('note'),
    resolution: text('resolution'),
    handledBy: integer('handled_by').references(() => users.id),
    createdAt: ts('created_at').notNull().defaultNow(),
    resolvedAt: ts('resolved_at'),
  },
  (t) => [index('complaints_status').on(t.status)],
);

/** Сводный пост «Рейсы на <день>» в канале направления. */
export const channelPosts = pgTable(
  'channel_posts',
  {
    id: serial('id').primaryKey(),
    directionId: integer('direction_id')
      .notNull()
      .references(() => directions.id),
    day: text('day').notNull(),
    messageId: integer('message_id').notNull(),
    lastText: text('last_text').notNull().default(''),
    updatedAt: ts('updated_at').notNull().defaultNow(),
  },
  (t) => [uniqueIndex('channel_posts_direction_day').on(t.directionId, t.day)],
);

/** Почему подписка на «Рейсы на день» выключена: человек нажал «Не присылать» или заблокировал бота. */
export type DayOffReason = 'user' | 'blocked';

/**
 * Подписка «Рейсы на день» в личном чате с ботом: на какой маршрут (направление и сторона)
 * присылать сводку. Ключ — id чата, а не пользователя: подписаться может и гость без регистрации.
 * Строка не удаляется при отписке, а получает offAt — так в статистике видно, сколько отписалось.
 */
export const daySubscriptions = pgTable(
  'day_subscriptions',
  {
    chatId: bigint('chat_id', { mode: 'number' }).notNull(),
    directionId: integer('direction_id')
      .notNull()
      .references(() => directions.id),
    fromSide: text('from_side').$type<Side>().notNull(),
    createdAt: ts('created_at').notNull().defaultNow(),
    offAt: ts('off_at'),
    offReason: text('off_reason').$type<DayOffReason>(),
  },
  (t) => [primaryKey({ columns: [t.chatId, t.directionId, t.fromSide] })],
);

/** Сводка «Рейсы на <день>», присланная в чат: одна на чат и день, дальше она обновляется. */
export const dayDigests = pgTable(
  'day_digests',
  {
    chatId: bigint('chat_id', { mode: 'number' }).notNull(),
    day: text('day').notNull(),
    /** Номер сообщения. В MAX номера больше 2^31 (src/max/messages.ts), поэтому bigint. */
    messageId: bigint('message_id', { mode: 'number' }).notNull(),
    /**
     * id сообщения в самом MAX (mid). Номер messageId бот в MAX помнит только до перезапуска,
     * а по mid сводку можно изменить и удалить и после него. В Telegram — null.
     */
    maxMid: text('max_mid'),
    lastText: text('last_text').notNull(),
    /** Рейсы в сводке, когда её последний раз присылали заново. Рейс сверх них — повод опустить сводку вниз чата. */
    shownTrips: jsonb('shown_trips').$type<number[]>().notNull().default([]),
    /** Когда сводку последний раз присылали (а не правили): чаще digest_resend_minutes вниз не опускаем. */
    sentAt: ts('sent_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.chatId, t.day] })],
);

/** Числа-правила: лимиты и сроки. Меняются админом без правки кода. */
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

/** Незаконченные пошаговые сценарии пользователей (плагин conversations). */
export const conversationStates = pgTable('conversation_states', {
  key: text('key').primaryKey(),
  data: jsonb('data').notNull(),
  updatedAt: ts('updated_at').notNull().defaultNow(),
});

/**
 * Пользователи MAX. Бот внутри работает с числовыми id, как в Telegram, поэтому каждому
 * человеку из MAX выдаётся свой номер: MAX_ID_BASE + id (src/max/ids.ts). Этот номер и лежит
 * в users.telegram_id, visitors.telegram_id и ADMIN_IDS. id в MAX — 64-битный, храним строкой.
 */
export const maxUsers = pgTable('max_users', {
  id: serial('id').primaryKey(),
  maxUserId: text('max_user_id').notNull().unique(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

const bytea = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => 'bytea',
  fromDriver: (v) => new Uint8Array(v),
  toDriver: (v) => Buffer.from(v),
});

/**
 * Фото, присланные в MAX (машина водителя). Ссылка на файл у MAX временная, а показывать фото
 * нужно и через неделю — админу в Telegram, в Mini App. Поэтому байты храним сами, ключ — токен
 * картинки в MAX (по нему же фото снова отправляется в MAX).
 */
export const maxFiles = pgTable('max_files', {
  token: text('token').primaryKey(),
  bytes: bytea('bytes').notNull(),
  type: text('type').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export type UserRow = typeof users.$inferSelect;
export type DriverRow = typeof drivers.$inferSelect;
export type DirectionRow = typeof directions.$inferSelect;
export type LocalityRow = typeof localities.$inferSelect;
export type TripRow = typeof trips.$inferSelect;
export type BookingRow = typeof bookings.$inferSelect;
export type RequestRow = typeof requests.$inferSelect;
export type ParcelRow = typeof parcels.$inferSelect;
export type ComplaintRow = typeof complaints.$inferSelect;
export type RatingRow = typeof ratings.$inferSelect;
export type SavedAddressRow = typeof savedAddresses.$inferSelect;
export type SavedPassengerRow = typeof savedPassengers.$inferSelect;
