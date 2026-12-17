/**
 * Праздничное оформление по часам телефона. Включается и выключается само, без выкладки.
 * Новый год — с 15 декабря по 14 января (до Старого Нового года включительно).
 * Посмотреть вне сезона: добавить к адресу Mini App ?ny=1 (выключить — ?ny=0).
 */
export function isNewYearSeason(now = new Date(), search = (globalThis as { location?: { search: string } }).location?.search ?? ''): boolean {
  const force = new URLSearchParams(search).get('ny');
  if (force === '1') return true;
  if (force === '0') return false;
  const month = now.getMonth();
  const day = now.getDate();
  return (month === 11 && day >= 15) || (month === 0 && day <= 14);
}

/** Считаем один раз при открытии: сессия Mini App короткая. */
export const NEW_YEAR = isNewYearSeason();
