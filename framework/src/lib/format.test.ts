import { describe, expect, it } from 'vitest';

import { formatDateTime } from './format';

describe('formatDateTime', () => {
    it('форматирует корректную дату', () => {
        const formatted = formatDateTime('2026-12-20T10:30:00.000Z');
        expect(formatted).toContain('2026');
        expect(formatted).not.toBe('время неизвестно');
    });

    it('возвращает запасной текст для пустой или битой даты', () => {
        expect(formatDateTime('')).toBe('время неизвестно');
        expect(formatDateTime('not-a-date')).toBe('время неизвестно');
    });
});
