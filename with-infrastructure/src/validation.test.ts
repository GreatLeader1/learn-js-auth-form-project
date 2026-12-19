import { describe, expect, it } from 'vitest';

import { validateEmail, validatePassword } from './validation';

describe('validateEmail', () => {
    it('требует непустой e-mail', () => {
        expect(validateEmail('')).toBe('Введите e-mail');
        expect(validateEmail('   ')).toBe('Введите e-mail');
    });

    it.each(['abc', 'abc@', '@example.com', 'abc@example', 'a b@example.com', 'abc@example.c'])(
        'отклоняет некорректный адрес %j',
        (email) => {
            expect(validateEmail(email)).toBe('Похоже, в адресе ошибка. Пример: name@example.com');
        },
    );

    it.each(['name@example.com', ' yoyoyooo@authform.dev ', 'user+tag@sub.domain.ru'])(
        'принимает корректный адрес %j',
        (email) => {
            expect(validateEmail(email)).toBe('');
        },
    );
});

describe('validatePassword', () => {
    it('требует непустой пароль', () => {
        expect(validatePassword('')).toBe('Введите пароль');
    });

    it('требует минимум 8 символов', () => {
        expect(validatePassword('abc123')).toBe('Пароль короче 8 символов');
    });

    it('требует хотя бы одну букву', () => {
        expect(validatePassword('12345678')).toBe('Добавьте хотя бы одну букву');
    });

    it('требует хотя бы одну цифру', () => {
        expect(validatePassword('abcdefgh')).toBe('Добавьте хотя бы одну цифру');
    });

    it.each(['abcdefg1', 'yoyoyooo!2026', 'Пароль123', 'a1b2c3d4'])(
        'принимает корректный пароль %j',
        (password) => {
            expect(validatePassword(password)).toBe('');
        },
    );
});
