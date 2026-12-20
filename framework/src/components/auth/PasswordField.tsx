import type { ChangeEvent, Ref } from 'react';

interface PasswordFieldProps {
    readonly value: string;
    readonly error: string;
    readonly visible: boolean;
    readonly inputRef: Ref<HTMLInputElement>;
    readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    readonly onBlur: () => void;
    readonly onToggle: () => void;
}

export function PasswordField({
    value,
    error,
    visible,
    inputRef,
    onChange,
    onBlur,
    onToggle,
}: PasswordFieldProps) {
    return (
        <div className="field">
            <label htmlFor="password">Пароль</label>
            <div className="field__control">
                <input
                    ref={inputRef}
                    type={visible ? 'text' : 'password'}
                    id="password"
                    name="password"
                    autoComplete="current-password"
                    minLength={8}
                    required
                    aria-describedby="password-hint password-error"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                />
                <button
                    type="button"
                    className="field__toggle"
                    aria-controls="password"
                    aria-pressed={visible}
                    onClick={onToggle}
                >
                    {visible ? 'Скрыть' : 'Показать'}
                </button>
            </div>
            <p id="password-hint" className="field__hint">
                Не короче 8 символов, хотя бы одна буква и одна цифра
            </p>
            <p id="password-error" className="field__error" aria-live="polite">
                {error}
            </p>
        </div>
    );
}
