import { isValidCredentials } from './credentials';
import { launchConfetti, prefersReducedMotion, startSnow } from './particles';
import { clearSession, loadSession, saveSession } from './session';
import type { FieldConfig, Provider, StatusState } from './types';
import { wait } from './utils';
import { validateEmail, validatePassword } from './validation';

const PROVIDER_NAMES: Readonly<Record<Provider, string>> = {
    google: 'Google',
    github: 'GitHub',
    vk: 'VK',
};

const KONAMI_CODE = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
] as const;

function queryElement(selector: string, root: ParentNode = document): Element {
    const element = root.querySelector(selector);
    if (element === null) {
        throw new Error(`Не найден элемент по селектору: ${selector}`);
    }
    return element;
}

function isProvider(value: string | undefined): value is Provider {
    return value === 'google' || value === 'github' || value === 'vk';
}

const form = queryElement('#login-form') as HTMLFormElement;
const emailInput = queryElement('#email') as HTMLInputElement;
const passwordInput = queryElement('#password') as HTMLInputElement;
const rememberInput = queryElement('#remember') as HTMLInputElement;
const submitBtn = queryElement('#submit-btn') as HTMLButtonElement;
const toggleBtn = queryElement('.field__toggle') as HTMLButtonElement;
const statusBox = queryElement('#form-status') as HTMLDivElement;
const socialBox = queryElement('.social') as HTMLElement;
const authLead = queryElement('.auth-lead') as HTMLParagraphElement;

// Элемент, место для ошибки и функция проверки.
const fields: readonly FieldConfig[] = [
    {
        input: emailInput,
        error: queryElement('#email-error') as HTMLElement,
        validate: validateEmail,
    },
    {
        input: passwordInput,
        error: queryElement('#password-error') as HTMLElement,
        validate: validatePassword,
    },
];

let sessionBanner: HTMLDivElement | null = null;
let konamiIndex = 0;

/* СООБЩЕНИЯ ПОЛЬЗОВАТЕЛЮ */

function markInvalid(input: HTMLInputElement): void {
    // Снимаем и снова ставим атрибут, чтобы анимация тряски проигралась повторно.
    input.removeAttribute('aria-invalid');
    input.getBoundingClientRect();
    input.setAttribute('aria-invalid', 'true');
}

function showError(field: FieldConfig, message: string): void {
    field.error.textContent = message;
    markInvalid(field.input);
}

function clearError(field: FieldConfig): void {
    field.error.textContent = '';
    field.input.removeAttribute('aria-invalid');
}

// Проверяет поле и показывает или убирает ошибку.
function checkField(field: FieldConfig): boolean {
    const message = field.validate(field.input.value);
    if (message !== '') {
        showError(field, message);
        return false;
    }
    clearError(field);
    return true;
}

// Пока пользователь печатает, только СНИМАЕМ ошибку, когда она исправлена.
function clearErrorIfFixed(field: FieldConfig): void {
    const isMarked = field.input.hasAttribute('aria-invalid');
    if (isMarked && field.validate(field.input.value) === '') {
        clearError(field);
    }
}

function showStatus(message: string, state: StatusState = 'info'): void {
    statusBox.textContent = message;
    statusBox.dataset.state = state;
}

function clearStatus(): void {
    statusBox.textContent = '';
    delete statusBox.dataset.state;
}

function setLoading(button: HTMLButtonElement, isLoading: boolean): void {
    button.classList.toggle('is-loading', isLoading);
    button.disabled = isLoading;
}

/* БАННЕР СЕССИИ */

function removeSessionBanner(): void {
    sessionBanner?.remove();
    sessionBanner = null;
}

// Баннер «Вы вошли как ...» создаём через DOM API.
function renderSessionBanner(email: string): void {
    removeSessionBanner();

    const text = document.createElement('span');
    text.textContent = `Вы вошли как ${email}`;

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'btn';
    logoutBtn.textContent = 'Выйти';
    logoutBtn.addEventListener('click', handleLogout);

    sessionBanner = document.createElement('div');
    sessionBanner.className = 'session-banner';
    sessionBanner.append(text, logoutBtn);
    authLead.after(sessionBanner);
}

/* ОБРАБОТЧИКИ СОБЫТИЙ */

async function handleSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault(); // не даём странице перезагрузиться
    clearStatus();

    // Проверяем ВСЕ поля, чтобы пользователь увидел все ошибки сразу.
    const results = fields.map(checkField);
    if (results.includes(false)) {
        showStatus('Исправьте ошибки в форме', 'error');
        fields.find(({ input }) => input.hasAttribute('aria-invalid'))?.input.focus();
        return;
    }

    setLoading(submitBtn, true);
    await wait(900); // имитация запроса на сервер
    const email = emailInput.value.trim();
    const isValid = isValidCredentials(email, passwordInput.value);
    setLoading(submitBtn, false);

    if (!isValid) {
        fields.forEach(({ input }) => {
            markInvalid(input);
        });
        showStatus('Неверный e-mail или пароль', 'error');
        passwordInput.focus();
        passwordInput.select();
        return;
    }

    saveSession(email, rememberInput.checked);
    renderSessionBanner(email);
    passwordInput.value = '';
    showStatus('Вход выполнен. Добро пожаловать!', 'success');
}

function handleLogout(): void {
    clearSession();
    removeSessionBanner();
    emailInput.value = '';
    passwordInput.value = '';
    rememberInput.checked = false;
    showStatus('Вы вышли из аккаунта', 'info');
    emailInput.focus();
}

function handleToggleClick(): void {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    toggleBtn.textContent = isHidden ? 'Скрыть' : 'Показать';
    toggleBtn.setAttribute('aria-pressed', String(isHidden));
}

// Один обработчик на контейнер для всех соцкнопок (делегирование событий).
async function handleSocialClick(event: MouseEvent): Promise<void> {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }
    const button = target.closest('[data-provider]');
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    const provider = button.dataset.provider;
    if (!isProvider(provider)) {
        return;
    }
    const providerName = PROVIDER_NAMES[provider];

    clearStatus();
    setLoading(button, true);
    await wait(1200);
    setLoading(button, false);
    showStatus(`Демо-режим: вход через ${providerName} не подключён`, 'info');
}

// Пасхалка: классический код Konami (↑ ↑ ↓ ↓ ← → ← → B A).
function handleKonami(event: KeyboardEvent): void {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    if (key === KONAMI_CODE[konamiIndex]) {
        konamiIndex += 1;
    } else {
        konamiIndex = key === KONAMI_CODE[0] ? 1 : 0;
    }

    if (konamiIndex === KONAMI_CODE.length) {
        konamiIndex = 0;
        if (!prefersReducedMotion) {
            launchConfetti();
        }
        showStatus('Секретный режим включён. Вы знаете классику!', 'success');
    }
}

/* ЗАПУСК */

function init(): void {
    fields.forEach((field) => {
        field.input.addEventListener('blur', () => {
            if (field.input.value !== '') {
                checkField(field);
            }
        });
        field.input.addEventListener('input', () => {
            clearErrorIfFixed(field);
        });
    });

    form.addEventListener('submit', (event) => {
        void handleSubmit(event);
    });
    toggleBtn.addEventListener('click', handleToggleClick);
    socialBox.addEventListener('click', (event) => {
        void handleSocialClick(event);
    });
    document.addEventListener('keydown', handleKonami);

    // Если сессия уже есть: подставляем e-mail и показываем баннер.
    const session = loadSession();
    if (session !== null) {
        emailInput.value = session.email;
        rememberInput.checked = session.remember;
        renderSessionBanner(session.email);
    }

    startSnow();
}

init();
