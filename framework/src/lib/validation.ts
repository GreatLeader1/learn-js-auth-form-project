export const PASSWORD_MIN_LENGTH = 8;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Каждая функция возвращает текст ошибки или пустую строку, если всё хорошо.

export function validateEmail(value: string): string {
    const email = value.trim();
    if (email === '') {
        return 'Введите e-mail';
    }
    if (!EMAIL_PATTERN.test(email)) {
        return 'Похоже, в адресе ошибка. Пример: name@example.com';
    }
    return '';
}

export function validatePassword(value: string): string {
    if (value === '') {
        return 'Введите пароль';
    }
    if (value.length < PASSWORD_MIN_LENGTH) {
        return `Пароль короче ${String(PASSWORD_MIN_LENGTH)} символов`;
    }
    if (!/\p{L}/u.test(value)) {
        return 'Добавьте хотя бы одну букву';
    }
    if (!/\d/.test(value)) {
        return 'Добавьте хотя бы одну цифру';
    }
    return '';
}
