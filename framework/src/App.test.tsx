import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import App, { AppRoutes } from './App';
import { STORAGE_KEY, saveSession } from './lib/session';
import { useAuthStore } from './store/authStore';

const VALID_EMAIL = 'yoyoyooo@authform.dev';
const VALID_PASSWORD = 'yoyoyooo!2026';

function renderRoutes(initialPath: string) {
    return render(
        <MemoryRouter initialEntries={[initialPath]}>
            <AppRoutes />
        </MemoryRouter>,
    );
}

function getHeaderNav(): HTMLElement {
    return screen.getByRole('navigation', { name: 'Основная навигация' });
}

afterEach(() => {
    window.location.hash = '';
});

describe('App', () => {
    it('показывает шапку, подвал и ссылки навигации на главной', () => {
        renderRoutes('/');

        expect(screen.getByRole('link', { name: 'AuthForm – на главную' })).toBeInTheDocument();

        const headerNav = getHeaderNav();
        expect(within(headerNav).getByRole('link', { name: 'Главная' })).toHaveAttribute(
            'aria-current',
            'page',
        );
        expect(within(headerNav).getByRole('link', { name: 'О проекте' })).toBeInTheDocument();
        expect(within(headerNav).queryByRole('link', { name: 'Профиль' })).not.toBeInTheDocument();

        expect(screen.getByText(/© 2026 AuthForm/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Перейти к содержимому' })).toBeInTheDocument();
        expect(document.title).toBe('Вход в аккаунт – AuthForm');
    });

    it('skip-link переводит фокус на основное содержимое и не ломает маршрут', async () => {
        const user = userEvent.setup();
        renderRoutes('/');

        await user.click(screen.getByRole('link', { name: 'Перейти к содержимому' }));

        expect(screen.getByRole('main')).toHaveFocus();
        expect(
            screen.getByRole('heading', { level: 1, name: 'Войти в аккаунт' }),
        ).toBeInTheDocument();
    });

    it('переходит на страницу «О проекте» по ссылке в шапке', async () => {
        const user = userEvent.setup();
        renderRoutes('/');
        const headerNav = getHeaderNav();

        await user.click(within(headerNav).getByRole('link', { name: 'О проекте' }));

        expect(
            screen.getByRole('heading', { level: 1, name: 'Одна форма – три реализации' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Этапы' })).toBeInTheDocument();
        expect(screen.getByText(/neobrutalism/)).toBeInTheDocument();
        expect(document.title).toBe('О проекте – AuthForm');
        expect(within(headerNav).getByRole('link', { name: 'О проекте' })).toHaveAttribute(
            'aria-current',
            'page',
        );
    });

    it('перенаправляет с /profile на вход без сессии', () => {
        renderRoutes('/profile');

        expect(
            screen.getByRole('heading', { level: 1, name: 'Войти в аккаунт' }),
        ).toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Личный кабинет' })).not.toBeInTheDocument();
    });

    it('открывает /profile с активной сессией и показывает данные', () => {
        const saved = saveSession(VALID_EMAIL, false);
        useAuthStore.setState({
            session: { email: VALID_EMAIL, loggedInAt: saved.loggedInAt, remember: false },
        });

        renderRoutes('/profile');

        expect(
            screen.getByRole('heading', { level: 1, name: 'Личный кабинет' }),
        ).toBeInTheDocument();
        expect(screen.getByText(VALID_EMAIL)).toBeInTheDocument();
        expect(screen.getByText(/sessionStorage/)).toBeInTheDocument();
        expect(within(getHeaderNav()).getByRole('link', { name: 'Профиль' })).toHaveAttribute(
            'aria-current',
            'page',
        );
    });

    it('после входа показывает «Профиль» в шапке, а выход из профиля возвращает на форму', async () => {
        const user = userEvent.setup();
        renderRoutes('/');
        const headerNav = getHeaderNav();
        expect(within(headerNav).queryByRole('link', { name: 'Профиль' })).not.toBeInTheDocument();

        await user.type(screen.getByLabelText('E-mail'), VALID_EMAIL);
        await user.type(screen.getByLabelText('Пароль'), VALID_PASSWORD);
        await user.click(screen.getByRole('button', { name: 'Войти' }));
        await screen.findByText('Вход выполнен. Добро пожаловать!');

        await user.click(within(headerNav).getByRole('link', { name: 'Профиль' }));
        expect(
            screen.getByRole('heading', { level: 1, name: 'Личный кабинет' }),
        ).toBeInTheDocument();
        expect(screen.getByText(/sessionStorage/)).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Выйти' }));

        expect(
            screen.getByRole('heading', { level: 1, name: 'Войти в аккаунт' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Вы вышли из аккаунта');
        expect(screen.queryByText(/Вы вошли как/)).not.toBeInTheDocument();
        expect(screen.getByLabelText('E-mail')).toHaveValue('');
        expect(screen.getByLabelText('Пароль')).toHaveValue('');
        expect(within(headerNav).queryByRole('link', { name: 'Профиль' })).not.toBeInTheDocument();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('возвращает на форму входа по кнопке «К форме входа» из профиля', async () => {
        const user = userEvent.setup();
        const saved = saveSession(VALID_EMAIL, true);
        useAuthStore.setState({
            session: { email: VALID_EMAIL, loggedInAt: saved.loggedInAt, remember: true },
        });
        renderRoutes('/profile');

        await user.click(screen.getByRole('link', { name: 'К форме входа' }));

        expect(
            screen.getByRole('heading', { level: 1, name: 'Войти в аккаунт' }),
        ).toBeInTheDocument();
        expect(screen.getByText(`Вы вошли как ${VALID_EMAIL}`)).toBeInTheDocument();
    });

    it('показывает 404 для неизвестного маршрута и возвращает на главную', async () => {
        const user = userEvent.setup();
        renderRoutes('/unknown-page');

        expect(
            screen.getByRole('heading', { level: 1, name: 'Страница не найдена' }),
        ).toBeInTheDocument();
        expect(document.title).toBe('Страница не найдена – AuthForm');

        await user.click(screen.getByRole('link', { name: 'На главную' }));

        expect(
            screen.getByRole('heading', { level: 1, name: 'Войти в аккаунт' }),
        ).toBeInTheDocument();
    });

    it('запускает конфетти и секретное сообщение по коду Konami', async () => {
        const user = userEvent.setup();
        renderRoutes('/');

        await user.keyboard(
            '{ArrowUp}{ArrowUp}{ArrowDown}{ArrowDown}{ArrowLeft}{ArrowRight}{ArrowLeft}{ArrowRight}ba',
        );

        expect(screen.getByRole('status')).toHaveTextContent(
            'Секретный режим включён. Вы знаете классику!',
        );
        expect(screen.getByRole('status')).toHaveAttribute('data-state', 'success');
        expect(document.querySelectorAll('.particle--confetti').length).toBeGreaterThan(0);
    });

    it('HashRouter открывает маршрут из hash в адресной строке', () => {
        window.location.hash = '#/about';

        render(<App />);

        expect(
            screen.getByRole('heading', { level: 1, name: 'Одна форма – три реализации' }),
        ).toBeInTheDocument();
    });
});
