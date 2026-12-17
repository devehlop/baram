import { describe, expect, it } from 'vitest';
import { isNewYearSeason } from '../miniapp/src/season.js';

const on = (iso: string, search = '') => isNewYearSeason(new Date(`${iso}T12:00:00`), search);

describe('новогоднее оформление Mini App', () => {
  it('включено с 15 декабря по 14 января', () => {
    expect(on('2026-12-14')).toBe(false);
    expect(on('2026-12-15')).toBe(true);
    expect(on('2026-12-31')).toBe(true);
    expect(on('2027-01-01')).toBe(true);
    expect(on('2027-01-14')).toBe(true);
    expect(on('2027-01-15')).toBe(false);
    expect(on('2027-07-01')).toBe(false);
  });

  it('?ny=1 и ?ny=0 включают и выключают вручную', () => {
    expect(on('2027-07-01', '?ny=1')).toBe(true);
    expect(on('2026-12-31', '?ny=0')).toBe(false);
  });
});
