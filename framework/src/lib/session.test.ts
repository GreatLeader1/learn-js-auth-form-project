import { afterEach, describe, expect, it, vi } from 'vitest';

import { STORAGE_KEY, clearSession, loadSession, saveSession } from './session';
import type { KeyValueStorage, SessionStoragePair } from '../types';

class MemoryStorage implements KeyValueStorage {
    private readonly items = new Map<string, string>();

    getItem(key: string): string | null {
        return this.items.get(key) ?? null;
    }

    setItem(key: string, value: string): void {
        this.items.set(key, value);
    }

    removeItem(key: string): void {
        this.items.delete(key);
    }
}

function createStorages(): SessionStoragePair {
    return { local: new MemoryStorage(), session: new MemoryStorage() };
}

function readPayload(storage: KeyValueStorage): Record<string, unknown> {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
        throw new Error('Сессия не сохранена');
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
        throw new Error('Ожидался объект сессии');
    }
    return parsed as Record<string, unknown>;
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('session', () => {
    it('с включённой галочкой пишет только в localStorage', () => {
        const storages = createStorages();
        saveSession('user@example.com', true, storages);
        expect(storages.local.getItem(STORAGE_KEY)).not.toBeNull();
        expect(storages.session.getItem(STORAGE_KEY)).toBeNull();
    });

    it('с выключенной галочкой пишет только в sessionStorage', () => {
        const storages = createStorages();
        saveSession('user@example.com', false, storages);
        expect(storages.session.getItem(STORAGE_KEY)).not.toBeNull();
        expect(storages.local.getItem(STORAGE_KEY)).toBeNull();
    });

    it('сохраняет e-mail и время входа, но не пароль', () => {
        const storages = createStorages();
        const saved = saveSession('user@example.com', true, storages);
        const payload = readPayload(storages.local);
        expect(payload.email).toBe('user@example.com');
        expect(payload.loggedInAt).toBe(saved.loggedInAt);
        expect(typeof payload.loggedInAt).toBe('string');
        expect(Number.isNaN(Date.parse(String(payload.loggedInAt)))).toBe(false);
        expect(payload).not.toHaveProperty('password');
    });

    it('loadSession возвращает e-mail, время входа и признак запоминания из localStorage', () => {
        const storages = createStorages();
        const saved = saveSession('user@example.com', true, storages);
        expect(loadSession(storages)).toEqual({
            email: 'user@example.com',
            loggedInAt: saved.loggedInAt,
            remember: true,
        });
    });

    it('loadSession читает sessionStorage, если localStorage пуст', () => {
        const storages = createStorages();
        const saved = saveSession('user@example.com', false, storages);
        expect(loadSession(storages)).toEqual({
            email: 'user@example.com',
            loggedInAt: saved.loggedInAt,
            remember: false,
        });
    });

    it('повторное сохранение не оставляет старую сессию во втором хранилище', () => {
        const storages = createStorages();
        saveSession('first@example.com', true, storages);
        const second = saveSession('second@example.com', false, storages);
        expect(storages.local.getItem(STORAGE_KEY)).toBeNull();
        expect(loadSession(storages)).toEqual({
            email: 'second@example.com',
            loggedInAt: second.loggedInAt,
            remember: false,
        });
    });

    it('clearSession очищает оба хранилища', () => {
        const storages = createStorages();
        saveSession('user@example.com', true, storages);
        clearSession(storages);
        expect(storages.local.getItem(STORAGE_KEY)).toBeNull();
        expect(loadSession(storages)).toBeNull();
    });

    it('loadSession игнорирует битый JSON и данные без e-mail', () => {
        const storages = createStorages();
        storages.local.setItem(STORAGE_KEY, '{not json');
        storages.session.setItem(STORAGE_KEY, JSON.stringify({ loggedInAt: '2026-01-01' }));
        expect(loadSession(storages)).toBeNull();
    });

    it('loadSession находит сессию в localStorage, даже если sessionStorage повреждён', () => {
        const storages = createStorages();
        storages.local.setItem(
            STORAGE_KEY,
            JSON.stringify({
                email: 'user@example.com',
                loggedInAt: '2026-01-01T00:00:00.000Z',
            }),
        );
        storages.session.setItem(STORAGE_KEY, 'oops');
        expect(loadSession(storages)).toEqual({
            email: 'user@example.com',
            loggedInAt: '2026-01-01T00:00:00.000Z',
            remember: true,
        });
    });

    it('не падает, если хранилище выбрасывает ошибку', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        const brokenStorage: KeyValueStorage = {
            getItem: () => {
                throw new Error('denied');
            },
            setItem: () => {
                throw new Error('denied');
            },
            removeItem: () => {
                throw new Error('denied');
            },
        };
        const storages: SessionStoragePair = {
            local: brokenStorage,
            session: new MemoryStorage(),
        };

        expect(() => {
            saveSession('user@example.com', true, storages);
        }).not.toThrow();
        expect(() => {
            clearSession(storages);
        }).not.toThrow();
        expect(loadSession(storages)).toBeNull();
        expect(warn).toHaveBeenCalled();
    });
});
