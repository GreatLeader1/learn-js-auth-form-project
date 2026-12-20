import type { Credentials } from '../types';

// «Правильная» пара для демо. В реальном приложении проверку делает сервер.
export const VALID_CREDENTIALS: Readonly<Credentials> = Object.freeze({
    email: 'yoyoyooo@authform.dev',
    password: 'yoyoyooo!2026',
});

export function isValidCredentials(email: string, password: string): boolean {
    return (
        email.trim().toLowerCase() === VALID_CREDENTIALS.email &&
        password === VALID_CREDENTIALS.password
    );
}
