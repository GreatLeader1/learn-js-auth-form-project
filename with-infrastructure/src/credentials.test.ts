import { describe, expect, it } from 'vitest';

import { isValidCredentials } from './credentials';

describe('isValidCredentials', () => {
    it('принимает верную пару', () => {
        expect(isValidCredentials('yoyoyooo@authform.dev', 'yoyoyooo!2026')).toBe(true);
    });

    it('не учитывает регистр и пробелы по краям e-mail', () => {
        expect(isValidCredentials('  YOYOYOOO@AuthForm.dev  ', 'yoyoyooo!2026')).toBe(true);
    });

    it('учитывает регистр пароля', () => {
        expect(isValidCredentials('yoyoyooo@authform.dev', 'YOYOYOOO!2026')).toBe(false);
    });

    it.each([
        ['other@authform.dev', 'yoyoyooo!2026'],
        ['yoyoyooo@authform.dev', 'wrong-password1'],
        ['', ''],
    ])('отклоняет неверную пару %j / %j', (email, password) => {
        expect(isValidCredentials(email, password)).toBe(false);
    });
});
