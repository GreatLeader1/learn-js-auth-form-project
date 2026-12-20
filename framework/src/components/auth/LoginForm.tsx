import { useRef, useState } from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';

import { useAuthStore } from '../../store/authStore';
import { validateEmail, validatePassword } from '../../lib/validation';
import { EmailField } from './EmailField';
import { PasswordField } from './PasswordField';
import { StatusMessage } from './StatusMessage';

interface FieldErrors {
    readonly email: string;
    readonly password: string;
}

const EMPTY_ERRORS: FieldErrors = { email: '', password: '' };

// Снимаем и снова ставим атрибут, чтобы CSS-анимация тряски проигралась повторно.
function markInvalid(input: HTMLInputElement | null): void {
    if (input === null) {
        return;
    }
    input.removeAttribute('aria-invalid');
    void input.getBoundingClientRect();
    input.setAttribute('aria-invalid', 'true');
}

function clearInvalid(input: HTMLInputElement | null): void {
    input?.removeAttribute('aria-invalid');
}

export function LoginForm() {
    const session = useAuthStore((state) => state.session);
    const login = useAuthStore((state) => state.login);
    const isLoading = useAuthStore((state) => state.isLoading);
    const setStatus = useAuthStore((state) => state.setStatus);
    const clearStatus = useAuthStore((state) => state.clearStatus);

    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    const [email, setEmail] = useState(session?.email ?? '');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(session?.remember ?? false);
    const [errors, setErrors] = useState<FieldErrors>(EMPTY_ERRORS);
    const [passwordVisible, setPasswordVisible] = useState(false);

    // Проверяет поле и показывает или убирает ошибку.
    function checkEmail(value: string): boolean {
        const message = validateEmail(value);
        setErrors((previous) => ({ ...previous, email: message }));
        if (message === '') {
            clearInvalid(emailRef.current);
            return true;
        }
        markInvalid(emailRef.current);
        return false;
    }

    function checkPassword(value: string): boolean {
        const message = validatePassword(value);
        setErrors((previous) => ({ ...previous, password: message }));
        if (message === '') {
            clearInvalid(passwordRef.current);
            return true;
        }
        markInvalid(passwordRef.current);
        return false;
    }

    // Пока пользователь печатает, только снимаем ошибку, когда она исправлена.
    function handleEmailChange(event: ChangeEvent<HTMLInputElement>): void {
        const { value } = event.target;
        setEmail(value);
        const hasError =
            errors.email !== '' || (emailRef.current?.hasAttribute('aria-invalid') ?? false);
        if (hasError && validateEmail(value) === '') {
            clearInvalid(emailRef.current);
            setErrors((previous) => ({ ...previous, email: '' }));
        }
    }

    function handlePasswordChange(event: ChangeEvent<HTMLInputElement>): void {
        const { value } = event.target;
        setPassword(value);
        const hasError =
            errors.password !== '' || (passwordRef.current?.hasAttribute('aria-invalid') ?? false);
        if (hasError && validatePassword(value) === '') {
            clearInvalid(passwordRef.current);
            setErrors((previous) => ({ ...previous, password: '' }));
        }
    }

    function handleEmailBlur(): void {
        if (email !== '') {
            checkEmail(email);
        }
    }

    function handlePasswordBlur(): void {
        if (password !== '') {
            checkPassword(password);
        }
    }

    function handleRememberChange(event: ChangeEvent<HTMLInputElement>): void {
        setRemember(event.target.checked);
    }

    function handleTogglePassword(): void {
        setPasswordVisible((visible) => !visible);
    }

    function handleForgotPassword(): void {
        setStatus('Демо-режим: восстановление пароля не подключено', 'info');
    }

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        clearStatus();

        // Проверяем все поля, чтобы пользователь увидел все ошибки сразу.
        const isEmailValid = checkEmail(email);
        const isPasswordValid = checkPassword(password);
        if (!isEmailValid || !isPasswordValid) {
            setStatus('Исправьте ошибки в форме', 'error');
            (isEmailValid ? passwordRef.current : emailRef.current)?.focus();
            return;
        }

        const outcome = await login({ email, password }, remember);
        if (outcome === 'invalid') {
            markInvalid(emailRef.current);
            markInvalid(passwordRef.current);
            const passwordInput = passwordRef.current;
            if (passwordInput !== null) {
                passwordInput.focus();
                passwordInput.select();
            }
            return;
        }

        if (outcome === 'success') {
            setPassword('');
            setErrors(EMPTY_ERRORS);
        }
    }

    return (
        <form
            id="login-form"
            action="#"
            method="post"
            noValidate
            onSubmit={(event) => {
                void handleSubmit(event);
            }}
        >
            <fieldset className="credentials">
                <legend className="visually-hidden">Данные для входа</legend>

                <EmailField
                    value={email}
                    error={errors.email}
                    autoFocus={session === null}
                    inputRef={emailRef}
                    onChange={handleEmailChange}
                    onBlur={handleEmailBlur}
                />

                <PasswordField
                    value={password}
                    error={errors.password}
                    visible={passwordVisible}
                    inputRef={passwordRef}
                    onChange={handlePasswordChange}
                    onBlur={handlePasswordBlur}
                    onToggle={handleTogglePassword}
                />
            </fieldset>

            <div className="form-row">
                <div className="checkbox">
                    <input
                        type="checkbox"
                        id="remember"
                        name="remember"
                        checked={remember}
                        onChange={handleRememberChange}
                    />
                    <label htmlFor="remember">Сохранять сессию</label>
                </div>
                <button type="button" className="link-button" onClick={handleForgotPassword}>
                    Забыли пароль?
                </button>
            </div>

            <button
                type="submit"
                id="submit-btn"
                className={`btn btn--primary${isLoading ? ' is-loading' : ''}`}
                disabled={isLoading}
            >
                <span className="btn__label">Войти</span>
                <span className="btn__spinner" aria-hidden="true"></span>
            </button>

            <StatusMessage />
        </form>
    );
}
