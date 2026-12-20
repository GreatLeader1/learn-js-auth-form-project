import { isValidCredentials } from '../lib/credentials';
import { wait } from '../lib/utils';
import type { Provider } from '../types';

export const FAKE_API_DELAY_MS = 900;
export const FAKE_API_SOCIAL_DELAY_MS = 1100;

export interface FakeFetchOptions {
    readonly delayMs?: number;
}

const PROVIDER_NAMES: Readonly<Record<Provider, string>> = {
    google: 'Google',
    github: 'GitHub',
    vk: 'VK',
};

const KNOWN_PATHS: readonly string[] = ['/api/auth/login', '/api/auth/social', '/api/auth/logout'];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isProvider(value: unknown): value is Provider {
    return value === 'google' || value === 'github' || value === 'vk';
}

function parseJsonBody(raw: BodyInit | null | undefined): unknown {
    if (typeof raw !== 'string') {
        return null;
    }
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function jsonResponse(body: unknown, status: number): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

function getDelay(defaultDelay: number, options: FakeFetchOptions): number {
    if (options.delayMs !== undefined) {
        return options.delayMs;
    }
    // В тестах не ждём искусственную задержку, в браузере имитируем сеть.
    return import.meta.env.MODE === 'test' ? 0 : defaultDelay;
}

// Имитация fetch к несуществующему API: те же RequestInit и Response,
// искусственная задержка и заранее известные ответы сервера.
export async function fakeFetch(
    input: string | URL,
    init: RequestInit = {},
    options: FakeFetchOptions = {},
): Promise<Response> {
    const url = new URL(String(input), 'https://authform.local');
    const method = (init.method ?? 'GET').toUpperCase();
    const route = `${method} ${url.pathname}`;
    const defaultDelay =
        url.pathname === '/api/auth/social' ? FAKE_API_SOCIAL_DELAY_MS : FAKE_API_DELAY_MS;
    const delay = getDelay(defaultDelay, options);

    if (delay > 0) {
        await wait(delay);
    }

    if (route === 'POST /api/auth/login') {
        const body = parseJsonBody(init.body);
        if (
            !isRecord(body) ||
            typeof body.email !== 'string' ||
            typeof body.password !== 'string'
        ) {
            return jsonResponse({ message: 'Некорректный запрос' }, 400);
        }
        if (!isValidCredentials(body.email, body.password)) {
            return jsonResponse({ message: 'Неверный e-mail или пароль' }, 401);
        }
        return jsonResponse({ email: body.email.trim() }, 200);
    }

    if (route === 'POST /api/auth/social') {
        const body = parseJsonBody(init.body);
        if (!isRecord(body) || !isProvider(body.provider)) {
            return jsonResponse({ message: 'Некорректный запрос' }, 400);
        }
        return jsonResponse(
            { message: `Демо-режим: вход через ${PROVIDER_NAMES[body.provider]} не подключён` },
            200,
        );
    }

    if (route === 'POST /api/auth/logout') {
        return new Response(null, { status: 204 });
    }

    if (KNOWN_PATHS.includes(url.pathname)) {
        return jsonResponse({ message: 'Метод не поддерживается' }, 405);
    }

    return jsonResponse({ message: 'Не найдено' }, 404);
}
