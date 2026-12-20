import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { STORAGE_KEY, loadSession, saveSession } from '../lib/session';
import { useAuthStore } from '../store/authStore';
import { LoginPage } from './LoginPage';

const VALID_EMAIL = 'yoyoyooo@authform.dev';
const VALID_PASSWORD = 'yoyoyooo!2026';

function renderLoginPage() {
    return render(<LoginPage />);
}

describe('LoginPage', () => {
    it('показывает форму, соцсети и подсказки', () => {
        renderLoginPage();

        expect(
            screen.getByRole('heading', { level: 1, name: 'Войти в аккаунт' }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
        expect(screen.getByLabelText('Пароль')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Войти через Google' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Войти через GitHub' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Войти через VK' })).toBeInTheDocument();
        expect(screen.getByLabelText('Сохранять сессию')).not.toBeChecked();
        expect(screen.getByText('Например, name@example.com')).toBeInTheDocument();
        expect(
            screen.getByText('Не короче 8 символов, хотя бы одна буква и одна цифра'),
        ).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('');
    });

    it('показывает ошибки всех полей при пустом submit и ставит фокус на e-mail', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.click(screen.getByRole('button', { name: 'Войти' }));

        expect(await screen.findByText('Введите e-mail')).toBeInTheDocument();
        expect(screen.getByText('Введите пароль')).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Исправьте ошибки в форме');
        expect(screen.getByRole('status')).toHaveAttribute('data-state', 'error');
        expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByLabelText('Пароль')).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByLabelText('E-mail')).toHaveFocus();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('проверяет поля при blur и снимает ошибку, когда поле исправлено', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        const email = screen.getByLabelText('E-mail');
        await user.type(email, 'abc');
        await user.tab();
        expect(
            await screen.findByText('Похоже, в адресе ошибка. Пример: name@example.com'),
        ).toBeInTheDocument();
        expect(email).toHaveAttribute('aria-invalid', 'true');

        await user.type(email, '@example.com');
        expect(
            screen.queryByText('Похоже, в адресе ошибка. Пример: name@example.com'),
        ).not.toBeInTheDocument();
        expect(email).not.toHaveAttribute('aria-invalid');

        const password = screen.getByLabelText('Пароль');
        await user.type(password, '12345678');
        await user.tab();
        expect(await screen.findByText('Добавьте хотя бы одну букву')).toBeInTheDocument();
        expect(password).toHaveAttribute('aria-invalid', 'true');

        await user.clear(password);
        await user.type(password, 'abcdefg1');
        expect(screen.queryByText('Добавьте хотя бы одну букву')).not.toBeInTheDocument();
        expect(password).not.toHaveAttribute('aria-invalid');
    });

    it('переключает показ пароля', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        expect(screen.getByLabelText('Пароль')).toHaveAttribute('type', 'password');
        const toggle = screen.getByRole('button', { name: 'Показать' });
        expect(toggle).toHaveAttribute('aria-pressed', 'false');
        expect(toggle).toHaveAttribute('aria-controls', 'password');

        await user.click(toggle);
        expect(screen.getByLabelText('Пароль')).toHaveAttribute('type', 'text');
        const hideButton = screen.getByRole('button', { name: 'Скрыть' });
        expect(hideButton).toHaveAttribute('aria-pressed', 'true');

        await user.click(hideButton);
        expect(screen.getByLabelText('Пароль')).toHaveAttribute('type', 'password');
        expect(screen.getByRole('button', { name: 'Показать' })).toHaveAttribute(
            'aria-pressed',
            'false',
        );
    });

    it('сообщает о неверном пароле и помечает оба поля', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.type(screen.getByLabelText('E-mail'), VALID_EMAIL);
        await user.type(screen.getByLabelText('Пароль'), 'wrong-pass1');
        await user.click(screen.getByRole('button', { name: 'Войти' }));

        expect(await screen.findByText('Неверный e-mail или пароль')).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveAttribute('data-state', 'error');

        const email = screen.getByLabelText('E-mail');
        const password = screen.getByLabelText('Пароль');
        expect(email).toHaveAttribute('aria-invalid', 'true');
        expect(password).toHaveAttribute('aria-invalid', 'true');
        expect(password).toHaveFocus();
        expect(useAuthStore.getState().session).toBeNull();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(screen.queryByText(/Вы вошли как/)).not.toBeInTheDocument();
    });

    it('выполняет вход с запоминанием сессии и показывает баннер', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.type(screen.getByLabelText('E-mail'), VALID_EMAIL);
        await user.type(screen.getByLabelText('Пароль'), VALID_PASSWORD);
        await user.click(screen.getByLabelText('Сохранять сессию'));
        await user.click(screen.getByRole('button', { name: 'Войти' }));

        expect(await screen.findByText('Вход выполнен. Добро пожаловать!')).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveAttribute('data-state', 'success');
        expect(screen.getByText(`Вы вошли как ${VALID_EMAIL}`)).toBeInTheDocument();
        expect(screen.getByLabelText('E-mail')).toHaveValue(VALID_EMAIL);
        expect(screen.getByLabelText('Пароль')).toHaveValue('');
        expect(screen.getByLabelText('Сохранять сессию')).toBeChecked();

        const raw = localStorage.getItem(STORAGE_KEY);
        expect(raw).not.toBeNull();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
        const payload = JSON.parse(raw ?? '{}') as Record<string, unknown>;
        expect(payload.email).toBe(VALID_EMAIL);
        expect(typeof payload.loggedInAt).toBe('string');
        expect(payload).not.toHaveProperty('password');
        expect(useAuthStore.getState().session).toMatchObject({
            email: VALID_EMAIL,
            remember: true,
        });
    });

    it('без галочки сохраняет сессию только в sessionStorage', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.type(screen.getByLabelText('E-mail'), VALID_EMAIL);
        await user.type(screen.getByLabelText('Пароль'), VALID_PASSWORD);
        await user.click(screen.getByRole('button', { name: 'Войти' }));

        expect(await screen.findByText('Вход выполнен. Добро пожаловать!')).toBeInTheDocument();
        expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(loadSession()).toMatchObject({ email: VALID_EMAIL, remember: false });
    });

    it('выходит из аккаунта по кнопке в баннере и очищает форму', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.type(screen.getByLabelText('E-mail'), VALID_EMAIL);
        await user.type(screen.getByLabelText('Пароль'), VALID_PASSWORD);
        await user.click(screen.getByRole('button', { name: 'Войти' }));
        await screen.findByText('Вход выполнен. Добро пожаловать!');

        await user.click(screen.getByRole('button', { name: 'Выйти' }));

        expect(screen.getByRole('status')).toHaveTextContent('Вы вышли из аккаунта');
        expect(screen.getByRole('status')).toHaveAttribute('data-state', 'info');
        expect(screen.queryByText(/Вы вошли как/)).not.toBeInTheDocument();
        expect(screen.getByLabelText('E-mail')).toHaveValue('');
        expect(screen.getByLabelText('Пароль')).toHaveValue('');
        expect(screen.getByLabelText('Сохранять сессию')).not.toBeChecked();
        expect(screen.getByLabelText('E-mail')).toHaveFocus();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('поднимает сохранённую сессию: e-mail, галочку и баннер', () => {
        saveSession(VALID_EMAIL, true);
        useAuthStore.getState().restoreSession();

        renderLoginPage();

        expect(screen.getByLabelText('E-mail')).toHaveValue(VALID_EMAIL);
        expect(screen.getByLabelText('Пароль')).toHaveValue('');
        expect(screen.getByLabelText('Сохранять сессию')).toBeChecked();
        expect(screen.getByText(`Вы вошли как ${VALID_EMAIL}`)).toBeInTheDocument();
        expect(screen.getByRole('status').textContent).toBe('');
    });

    it('показывает демо-сообщение после нажатия на соцсеть', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        const googleButton = screen.getByRole('button', { name: 'Войти через Google' });
        await user.click(googleButton);

        expect(
            await screen.findByText('Демо-режим: вход через Google не подключён'),
        ).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveAttribute('data-state', 'info');
        expect(googleButton).toBeEnabled();
        expect(googleButton).not.toHaveClass('is-loading');
        expect(useAuthStore.getState().session).toBeNull();
    });

    it('показывает демо-сообщения для восстановления пароля и регистрации', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.click(screen.getByRole('button', { name: 'Забыли пароль?' }));
        expect(screen.getByRole('status')).toHaveTextContent(
            'Демо-режим: восстановление пароля не подключено',
        );

        await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
        expect(screen.getByRole('status')).toHaveTextContent(
            'Демо-режим: регистрация не подключена',
        );
    });
});
