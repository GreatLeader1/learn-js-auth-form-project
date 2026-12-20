# AGENTS.md

Инструкции для работы с репозиторием учебного проекта **learn-js-auth-form-project** – формы авторизации, реализованной в трёх вариантах: нативно, с инфраструктурой и на React.

## Структура проекта

- `native/` – исходная версия на HTML, CSS и JavaScript без инструментов.
- `with-infrastructure/` – та же форма на TypeScript с npm, TypeScript, Vite, ESLint, Prettier и Vitest.
- `framework/` – версия на React с Zustand, React Router (HashRouter), имитацией API и тестами компонентов.

Каждый этап независим: при работе с `framework/` нельзя менять `native/` и `with-infrastructure/`, а при работе с `with-infrastructure/` – `native/`. Форма на всех этапах должна выглядеть и работать одинаково.

## Стек

- **native:** HTML5, CSS3, JavaScript.
- **with-infrastructure:** Node.js 24.11.0 (`.nvmrc`), npm 11.6.1, TypeScript 5.9.3, Vite 8, ESLint 10 (flat config, `typescript-eslint` strict), Prettier 3, Vitest 5.
- **framework:** React 19, React Router 7, Zustand 5, TypeScript, Vite 8, ESLint, Prettier, Vitest 5, Testing Library (`@testing-library/react`, `user-event`, `jest-dom`) и `jsdom`.

## Ключевые ограничения

- **Внешний вид:** neobrutalism, та же разметка, классы и поведение, что и в `native/`; общий `style.css` переносится между этапами.
- **Доступность:** семантические теги, `<label for>`, `aria-describedby`, `aria-invalid`, `aria-live`, `role="status"`, `aria-pressed`, skip-link и видимый фокус.
- **Сессия:** хранить только `{ email, loggedInAt }` под ключом `authform:session`; пароль не сохранять. При включённой галочке «Сохранять сессию» – `localStorage`, иначе `sessionStorage`.
- **Демо-доступ:** e-mail `yoyoyooo@authform.dev`, пароль `yoyoyooo!2026` (захардкожены для демонстрации).
- **Код и тексты:** отступ 4 пробела; короткое тире `–`, а не `—`; основная логика – именованные функции, короткие помощники и колбэки – стрелочные; свои типы лежат в `types.ts`; модули разделены по ответственности; комментарии и тексты на русском.
- **React:** переиспользуемые компоненты, состояние авторизации в Zustand, маршруты через `HashRouter`, запросы к несуществующему API – через `fakeFetch`.

## Команды проверки

Для `with-infrastructure/` и `framework/` команды выполняются из папки этапа:

```bash
fnm use
npm install
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

Запуск: `npm run serve` (dev-сервер Vite), `npm run preview` (просмотр сборки).

Для `native/`: открыть `native/index.html` в браузере.
