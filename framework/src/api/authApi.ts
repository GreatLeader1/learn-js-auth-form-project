import type { Credentials, Provider } from '../types';
import { fakeFetch } from './fakeFetch';

export interface LoginSuccess {
    readonly email: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

export function isLoginSuccess(value: unknown): value is LoginSuccess {
    return isRecord(value) && typeof value.email === 'string';
}

export function loginRequest(credentials: Credentials): Promise<Response> {
    return fakeFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
    });
}

export async function readErrorMessage(response: Response, fallback: string): Promise<string> {
    try {
        const payload: unknown = await response.json();
        if (isRecord(payload) && typeof payload.message === 'string') {
            return payload.message;
        }
    } catch {
        // Тело ответа не JSON – используем запасной текст.
    }
    return fallback;
}

export async function socialLoginRequest(provider: Provider): Promise<string> {
    const response = await fakeFetch('/api/auth/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
    });
    const payload: unknown = await response.json();
    if (!isRecord(payload) || typeof payload.message !== 'string') {
        throw new Error('Некорректный ответ социального входа');
    }
    return payload.message;
}

export async function logoutRequest(): Promise<void> {
    await fakeFetch('/api/auth/logout', { method: 'POST' });
}
