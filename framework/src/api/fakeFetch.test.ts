import { describe, expect, it, vi } from 'vitest';

import { fakeFetch } from './fakeFetch';

async function readJson(response: Response): Promise<Record<string, unknown>> {
    const payload: unknown = await response.json();
    if (typeof payload !== 'object' || payload === null) {
        throw new Error('Ожидался объект JSON');
    }
    return payload as Record<string, unknown>;
}

function loginRequest(body: string): Promise<Response> {
    return fakeFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
    });
}

describe('fakeFetch', () => {
    it('возвращает пользователя при верных данных', async () => {
        const response = await loginRequest(
            JSON.stringify({
                email: '  yoyoyooo@authform.dev  ',
                password: 'yoyoyooo!2026',
            }),
        );
        expect(response.status).toBe(200);
        expect(response.headers.get('Content-Type')).toBe('application/json');
        await expect(response.json()).resolves.toEqual({ email: 'yoyoyooo@authform.dev' });
    });

    it('возвращает 401 и сообщение при неверном пароле', async () => {
        const response = await loginRequest(
            JSON.stringify({
                email: 'yoyoyooo@authform.dev',
                password: 'wrong-pass1',
            }),
        );
        expect(response.status).toBe(401);
        expect(await readJson(response)).toEqual({ message: 'Неверный e-mail или пароль' });
    });

    it('возвращает 400 при отсутствующем или битом теле запроса', async () => {
        const withoutBody = await fakeFetch('/api/auth/login', { method: 'POST' });
        expect(withoutBody.status).toBe(400);

        const brokenJson = await loginRequest('{not json');
        expect(brokenJson.status).toBe(400);
        expect(await readJson(brokenJson)).toEqual({ message: 'Некорректный запрос' });
    });

    it('отвечает на вход через соцсеть', async () => {
        const response = await fakeFetch('/api/auth/social', {
            method: 'POST',
            body: JSON.stringify({ provider: 'github' }),
        });
        expect(response.status).toBe(200);
        expect(await readJson(response)).toEqual({
            message: 'Демо-режим: вход через GitHub не подключён',
        });
    });

    it('отклоняет неизвестную соцсеть', async () => {
        const response = await fakeFetch('/api/auth/social', {
            method: 'POST',
            body: JSON.stringify({ provider: 'mail' }),
        });
        expect(response.status).toBe(400);
        expect(await readJson(response)).toEqual({ message: 'Некорректный запрос' });
    });

    it('возвращает 204 при выходе', async () => {
        const response = await fakeFetch('/api/auth/logout', { method: 'POST' });
        expect(response.status).toBe(204);
    });

    it('возвращает 405 для неподдерживаемого метода и 404 для неизвестного пути', async () => {
        const wrongMethod = await fakeFetch('/api/auth/login');
        expect(wrongMethod.status).toBe(405);

        const unknownPath = await fakeFetch('/api/unknown');
        expect(unknownPath.status).toBe(404);
    });

    it('ждёт заданную задержку перед ответом', async () => {
        vi.useFakeTimers();
        try {
            const promise = fakeFetch('/api/auth/logout', { method: 'POST' }, { delayMs: 500 });
            let isDone = false;
            void promise.then(() => {
                isDone = true;
            });

            await vi.advanceTimersByTimeAsync(499);
            expect(isDone).toBe(false);

            await vi.advanceTimersByTimeAsync(1);
            const response = await promise;
            expect(response.status).toBe(204);
            expect(isDone).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });
});
