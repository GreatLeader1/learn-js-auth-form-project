import type { ChangeEvent, Ref } from 'react';

interface EmailFieldProps {
    readonly value: string;
    readonly error: string;
    readonly autoFocus: boolean;
    readonly inputRef: Ref<HTMLInputElement>;
    readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    readonly onBlur: () => void;
}

export function EmailField({
    value,
    error,
    autoFocus,
    inputRef,
    onChange,
    onBlur,
}: EmailFieldProps) {
    return (
        <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
                ref={inputRef}
                type="email"
                id="email"
                name="email"
                placeholder="name@example.com"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="off"
                spellCheck={false}
                required
                autoFocus={autoFocus}
                aria-describedby="email-hint email-error"
                value={value}
                onChange={onChange}
                onBlur={onBlur}
            />
            <p id="email-hint" className="field__hint">
                Например, name@example.com
            </p>
            <p id="email-error" className="field__error" aria-live="polite">
                {error}
            </p>
        </div>
    );
}
