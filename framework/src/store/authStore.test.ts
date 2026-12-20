import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as authApi from '../api/authApi';
import { STORAGE_KEY, loadSession } from '../lib/session';
import { useAuthStore } from './authStore';

const VALID_CREDENTIALS = {
    email: 'yoyoyooo@authform.dev',
    password: 'yoyoyooo!2026',
};

beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    useAuthStore.setState({ session: null, status: null, isLoading: false });
});

describe('authStore', () => {
    it('restoreSession поднимает сессию из localStorage', () => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                email: 'user@example.com',
                loggedInAt: '2026-12-20T10:00:00.000Z',
            }),
        );

        useAuthStore.getState().restoreSession();

        expect(useAuthStore.getState().session).toEqual({
            email: 'user@example.com',
            loggedInAt: '2026-12-20T10:00:00.000Z',
            remember: true,
        });
    });

    it('restoreSession оставляет сессию пустой, если сохранённой сессии нет', () => {
        useAuthStore.getState().restoreSession();
        expect(useAuthStore.getState().session).toBeNull();
    });

    it('login сохраняет сессию в localStorage при включённой галочке', async () => {
        const outcome = await useAuthStore.getState().login(VALID_CREDENTIALS, true);
        expect(outcome).toBe('success');

        const state = useAuthStore.getState();
        expect(state.session).toMatchObject({ email: VALID_CREDENTIALS.email, remember: true });
        expect(state.status).toEqual({
            message: 'Вход выполнен. Добро пожаловать!',
            state: 'success',
        });
        expect(state.isLoading).toBe(false);

        const raw = localStorage.getItem(STORAGE_KEY);
        expect(raw).not.toBeNull();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();

        const payload = JSON.parse(raw ?? '{}') as Record<string, unknown>;
        expect(payload.email).toBe(VALID_CREDENTIALS.email);
        expect(typeof payload.loggedInAt).toBe('string');
        expect(payload).not.toHaveProperty('password');
    });

    it('login без галочки пишет сессию в sessionStorage', async () => {
        const outcome = await useAuthStore.getState().login(VALID_CREDENTIALS, false);
        expect(outcome).toBe('success');

        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull();
        expect(useAuthStore.getState().session).toMatchObject({
            email: VALID_CREDENTIALS.email,
            remember: false,
        });
        expect(loadSession()).toMatchObject({ email: VALID_CREDENTIALS.email, remember: false });
    });

    it('login обрезает пробелы вокруг e-mail', async () => {
        const outcome = await useAuthStore
            .getState()
            .login(
                { email: '  yoyoyooo@authform.dev  ', password: VALID_CREDENTIALS.password },
                true,
            );
        expect(outcome).toBe('success');
        expect(useAuthStore.getState().session?.email).toBe(VALID_CREDENTIALS.email);
    });

    it('login с неверным паролем возвращает invalid и не создаёт сессию', async () => {
        const outcome = await useAuthStore
            .getState()
            .login({ email: VALID_CREDENTIALS.email, password: 'wrong-pass1' }, true);
        expect(outcome).toBe('invalid');

        const state = useAuthStore.getState();
        expect(state.session).toBeNull();
        expect(state.status).toEqual({ message: 'Неверный e-mail или пароль', state: 'error' });
        expect(state.isLoading).toBe(false);
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('login возвращает error, если запрос завершился сетевой ошибкой', async () => {
        const loginSpy = vi
            .spyOn(authApi, 'loginRequest')
            .mockRejectedValueOnce(new Error('network'));
        const outcome = await useAuthStore.getState().login(VALID_CREDENTIALS, true);
        expect(outcome).toBe('error');
        expect(loginSpy).toHaveBeenCalledOnce();

        const state = useAuthStore.getState();
        expect(state.session).toBeNull();
        expect(state.isLoading).toBe(false);
        expect(state.status?.state).toBe('error');
        expect(state.status?.message).toContain('Не удалось выполнить вход');
    });

    it('logout очищает сессию и оба хранилища', async () => {
        await useAuthStore.getState().login(VALID_CREDENTIALS, true);
        useAuthStore.getState().logout();

        const state = useAuthStore.getState();
        expect(state.session).toBeNull();
        expect(state.status).toEqual({ message: 'Вы вышли из аккаунта', state: 'info' });
        expect(loadSession()).toBeNull();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('setStatus и clearStatus управляют сообщением', () => {
        useAuthStore.getState().setStatus('Привет');
        expect(useAuthStore.getState().status).toEqual({ message: 'Привет', state: 'info' });

        useAuthStore.getState().setStatus('Ошибка', 'error');
        expect(useAuthStore.getState().status).toEqual({ message: 'Ошибка', state: 'error' });

        useAuthStore.getState().clearStatus();
        expect(useAuthStore.getState().status).toBeNull();
    });
});
