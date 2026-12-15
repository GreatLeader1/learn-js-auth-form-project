'use strict';

/* 1. КОНСТАНТЫ И ЭЛЕМЕНТЫ */

// «Правильная» пара для демо. В реальном приложении проверку делает сервер.
const VALID_CREDENTIALS = Object.freeze({
  email: 'yoyoyooo@authform.dev',
  password: 'yoyoyooo!2026',
});

const STORAGE_KEY = 'authform:session';
const PASSWORD_MIN_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PROVIDER_NAMES = { google: 'Google', github: 'GitHub', vk: 'VK' };
const CONFETTI_COLORS = ['#ffd23f', '#ff8fb1', '#7be0ad', '#c9b6ff', '#ffffff'];
const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a',
];

const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches;

// Стрелочные функции
const $ = (selector, root = document) => root.querySelector(selector);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const random = (min, max) => Math.random() * (max - min) + min;
const pick = (items) => items[Math.floor(Math.random() * items.length)];

const form = $('#login-form');
const emailInput = $('#email');
const passwordInput = $('#password');
const rememberInput = $('#remember');
const submitBtn = $('#submit-btn');
const toggleBtn = $('.field__toggle');
const statusBox = $('#form-status');

// Элемент, место для ошибки и функция проверки
const fields = [
  { input: emailInput, error: $('#email-error'), validate: validateEmail },
  { input: passwordInput, error: $('#password-error'), validate: validatePassword },
];

let sessionBanner = null;

/* 3. ВАЛИДАЦИЯ */
// Каждая функция возвращает текст ошибки или пустую строку, если всё хорошо

function validateEmail(value) {
  const email = value.trim();
  if (email === '') return 'Введите e-mail';
  if (!EMAIL_PATTERN.test(email)) {
    return 'Похоже, в адресе ошибка. Пример: name@example.com';
  }
  return '';
}

function validatePassword(value) {
  if (value === '') return 'Введите пароль';
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Пароль короче ${PASSWORD_MIN_LENGTH} символов`;
  }
  if (!/\p{L}/u.test(value)) return 'Добавьте хотя бы одну букву';
  if (!/\d/.test(value)) return 'Добавьте хотя бы одну цифру';
  return '';
}

/* 4. СООБЩЕНИЯ ПОЛЬЗОВАТЕЛЮ */

function markInvalid(input) {
  // Снимаем и снова ставим атрибут, чтобы анимация тряски проигрывалась повторно
  input.removeAttribute('aria-invalid');
  void input.offsetWidth; // принудительный пересчёт стилей
  input.setAttribute('aria-invalid', 'true');
}

function showError({ input, error }, message) {
  error.textContent = message;
  markInvalid(input);
}

function clearError({ input, error }) {
  error.textContent = '';
  input.removeAttribute('aria-invalid');
}

// Проверяет поле и показывает или убирает ошибку
function checkField(field) {
  const message = field.validate(field.input.value);
  if (message) {
    showError(field, message);
    return false;
  }
  clearError(field);
  return true;
}

// Пока пользователь печатает, только СНИМАЕМ ошибку, когда она исправлена
function clearErrorIfFixed(field) {
  const isMarked = field.input.hasAttribute('aria-invalid');
  if (isMarked && field.validate(field.input.value) === '') {
    clearError(field);
  }
}

function showStatus(message, state = 'info') {
  statusBox.textContent = message;
  statusBox.dataset.state = state;
}

function clearStatus() {
  statusBox.textContent = '';
  delete statusBox.dataset.state;
}

function setLoading(button, isLoading) {
  button.classList.toggle('is-loading', isLoading);
  button.disabled = isLoading;
}

/* 5. ПРОВЕРКА ДАННЫХ И ХРАНЕНИЕ СЕССИИ */

function isValidCredentials(email, password) {
  return (
    email.trim().toLowerCase() === VALID_CREDENTIALS.email &&
    password === VALID_CREDENTIALS.password
  );
}

function clearSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Не удалось очистить сессию:', error);
  }
}

// «Сохранять сессию» включено -> localStorage (переживает перезапуск браузера). Выключено -> sessionStorage (живёт, пока открыта вкладка).
// Пароль НЕ сохраняем никогда: только e-mail и время входа.
function saveSession(email, remember) {
  const storage = remember ? localStorage : sessionStorage;
  const data = JSON.stringify({ email, loggedInAt: new Date().toISOString() });
  try {
    clearSession();
    storage.setItem(STORAGE_KEY, data);
  } catch (error) {
    console.warn('Не удалось сохранить сессию:', error);
  }
}

function loadSession() {
  try {
    for (const storage of [sessionStorage, localStorage]) {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) continue;
      const { email } = JSON.parse(raw);
      if (typeof email === 'string') {
        return { email, remember: storage === localStorage };
      }
    }
  } catch (error) {
    console.warn('Не удалось прочитать сессию:', error);
  }
  return null;
}

function removeSessionBanner() {
  sessionBanner?.remove();
  sessionBanner = null;
}

// Баннер «Вы вошли как ...» создаём через DOM API.
function renderSessionBanner(email) {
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
  $('.auth-lead').after(sessionBanner);
}

/* 6. ОБРАБОТЧИКИ СОБЫТИЙ */

async function handleSubmit(event) {
  event.preventDefault(); // не даём странице перезагрузиться
  clearStatus();

  // Проверяем ВСЕ поля, чтобы пользователь увидел все ошибки сразу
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
    fields.forEach(({ input }) => markInvalid(input));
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

function handleLogout() {
  clearSession();
  removeSessionBanner();
  emailInput.value = '';
  passwordInput.value = '';
  rememberInput.checked = false;
  showStatus('Вы вышли из аккаунта', 'info');
  emailInput.focus();
}

function handleToggleClick() {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  toggleBtn.textContent = isHidden ? 'Скрыть' : 'Показать';
  toggleBtn.setAttribute('aria-pressed', String(isHidden));
}

// Один обработчик на контейнер для всех соцкнопок (делегирование событий)
async function handleSocialClick(event) {
  const button = event.target.closest('[data-provider]');
  if (!button) return;

  const provider = PROVIDER_NAMES[button.dataset.provider];
  clearStatus();
  setLoading(button, true);
  await wait(1200);
  setLoading(button, false);
  showStatus(`Демо-режим: вход через ${provider} не подключён`, 'info');
}

/* 7. БОНУС: СНЕГ И КОНФЕТТИ */

// Создаёт квадратик-частицу; движением управляет CSS через переменные
function spawnParticle({ className, color, duration, delay }) {
  const particle = document.createElement('span');
  particle.className = className;
  particle.setAttribute('aria-hidden', 'true');
  particle.style.setProperty('--x', `${random(0, 98)}vw`);
  particle.style.setProperty('--size', `${random(6, 14)}px`);
  particle.style.setProperty('--drift', `${random(-80, 80)}px`);
  particle.style.setProperty('--duration', `${random(...duration)}s`);
  particle.style.setProperty('--delay', `${random(...delay)}s`);
  if (color) particle.style.setProperty('--color', color);
  document.body.append(particle);
  return particle;
}

function startSnow(count = 30) {
  if (prefersReducedMotion) return;
  for (let i = 0; i < count; i += 1) {
    // Отрицательная задержка: частицы сразу «в пути», а не стартуют все сверху
    spawnParticle({ className: 'particle', duration: [8, 16], delay: [-16, 0] });
  }
}

function launchConfetti(count = 70) {
  for (let i = 0; i < count; i += 1) {
    const piece = spawnParticle({
      className: 'particle particle--confetti',
      color: pick(CONFETTI_COLORS),
      duration: [2, 4],
      delay: [0, 0.8],
    });
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
  }
}

// Пасхалка: классический код Konami (↑ ↑ ↓ ↓ ← → ← → B A)
let konamiIndex = 0;

function handleKonami(event) {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (key === KONAMI_CODE[konamiIndex]) {
    konamiIndex += 1;
  } else {
    konamiIndex = key === KONAMI_CODE[0] ? 1 : 0;
  }

  if (konamiIndex === KONAMI_CODE.length) {
    konamiIndex = 0;
    if (!prefersReducedMotion) launchConfetti();
    showStatus('Секретный режим включён. Вы знаете классику!', 'success');
  }
}

/* 8. ЗАПУСК */

function init() {
  fields.forEach((field) => {
    field.input.addEventListener('blur', () => {
      if (field.input.value !== '') checkField(field);
    });
    field.input.addEventListener('input', () => clearErrorIfFixed(field));
  });

  form.addEventListener('submit', handleSubmit);
  toggleBtn.addEventListener('click', handleToggleClick);
  $('.social').addEventListener('click', handleSocialClick);
  document.addEventListener('keydown', handleKonami);

  // Если сессия уже есть: подставляем e-mail и показываем баннер
  const session = loadSession();
  if (session) {
    emailInput.value = session.email;
    rememberInput.checked = session.remember;
    renderSessionBanner(session.email);
  }

  startSnow();
}

init();