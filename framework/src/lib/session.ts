import type { KeyValueStorage, LoadedSession, SessionData, SessionStoragePair } from '../types';

export const STORAGE_KEY = 'authform:session';

function getDefaultStorages(): SessionStoragePair {
    return { local: localStorage, session: sessionStorage };
}

function parseSession(raw: string): SessionData | null {
    try {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== 'object' || parsed === null) {
            return null;
        }
        const record = parsed as Record<string, unknown>;
        const { email, loggedInAt } = record;
        if (typeof email !== 'string') {
            return null;
        }
        return {
            email,
            loggedInAt: typeof loggedInAt === 'string' ? loggedInAt : '',
        };
    } catch {
        return null;
    }
}

export function clearSession(storages: SessionStoragePair = getDefaultStorages()): void {
    try {
        storages.session.removeItem(STORAGE_KEY);
        storages.local.removeItem(STORAGE_KEY);
    } catch (error) {
        console.warn('Не удалось очистить сессию:', error);
    }
}

// «Сохранять сессию» включено -> localStorage (переживает перезапуск браузера).
// Выключено -> sessionStorage (живёт, пока открыта вкладка).
// Пароль НЕ сохраняем никогда: только e-mail и время входа.
export function saveSession(
    email: string,
    remember: boolean,
    storages: SessionStoragePair = getDefaultStorages(),
): SessionData {
    const storage = remember ? storages.local : storages.session;
    const data: SessionData = { email, loggedInAt: new Date().toISOString() };
    const serialized = JSON.stringify(data);
    try {
        clearSession(storages);
        storage.setItem(STORAGE_KEY, serialized);
    } catch (error) {
        console.warn('Не удалось сохранить сессию:', error);
    }
    return data;
}

export function loadSession(
    storages: SessionStoragePair = getDefaultStorages(),
): LoadedSession | null {
    const candidates: readonly (readonly [KeyValueStorage, boolean])[] = [
        [storages.session, false],
        [storages.local, true],
    ];
    try {
        for (const [storage, remember] of candidates) {
            const raw = storage.getItem(STORAGE_KEY);
            if (raw === null) {
                continue;
            }
            const session = parseSession(raw);
            if (session !== null) {
                return { email: session.email, loggedInAt: session.loggedInAt, remember };
            }
        }
    } catch (error) {
        console.warn('Не удалось прочитать сессию:', error);
    }
    return null;
}
