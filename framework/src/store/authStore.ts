import { create } from 'zustand';

import { isLoginSuccess, loginRequest, logoutRequest, readErrorMessage } from '../api/authApi';
import { clearSession, loadSession, saveSession } from '../lib/session';
import type { AuthStatus, Credentials, LoadedSession, StatusState } from '../types';

export type LoginOutcome = 'success' | 'invalid' | 'error';

export interface AuthState {
    session: LoadedSession | null;
    status: AuthStatus | null;
    isLoading: boolean;
    restoreSession: () => void;
    login: (credentials: Credentials, remember: boolean) => Promise<LoginOutcome>;
    logout: () => void;
    setStatus: (message: string, state?: StatusState) => void;
    clearStatus: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
    session: null,
    status: null,
    isLoading: false,

    // Вызывается один раз при старте приложения: поднимает сессию из localStorage/sessionStorage.
    restoreSession: () => {
        set({ session: loadSession() });
    },

    login: async (credentials, remember) => {
        set({ status: null, isLoading: true });
        try {
            const response = await loginRequest({
                email: credentials.email.trim(),
                password: credentials.password,
            });

            if (!response.ok) {
                const message = await readErrorMessage(
                    response,
                    'Не удалось выполнить вход. Попробуйте ещё раз',
                );
                set({ isLoading: false, status: { message, state: 'error' } });
                return response.status === 401 ? 'invalid' : 'error';
            }

            const payload: unknown = await response.json();
            if (!isLoginSuccess(payload)) {
                set({
                    isLoading: false,
                    status: { message: 'Сервер вернул некорректный ответ', state: 'error' },
                });
                return 'error';
            }

            const saved = saveSession(payload.email, remember);
            set({
                session: { email: saved.email, loggedInAt: saved.loggedInAt, remember },
                status: { message: 'Вход выполнен. Добро пожаловать!', state: 'success' },
                isLoading: false,
            });
            return 'success';
        } catch {
            set({
                isLoading: false,
                status: {
                    message: 'Не удалось выполнить вход. Проверьте соединение и попробуйте ещё раз',
                    state: 'error',
                },
            });
            return 'error';
        }
    },

    logout: () => {
        clearSession();
        set({
            session: null,
            status: { message: 'Вы вышли из аккаунта', state: 'info' },
            isLoading: false,
        });
        void logoutRequest().catch(() => undefined);
    },

    setStatus: (message, state = 'info') => {
        set({ status: { message, state } });
    },

    clearStatus: () => {
        set({ status: null });
    },
}));
