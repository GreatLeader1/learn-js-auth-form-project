import { LoginForm } from '../components/auth/LoginForm';
import { SessionBanner } from '../components/auth/SessionBanner';
import { SocialButtons } from '../components/auth/SocialButtons';
import { usePageTitle } from '../hooks/usePageTitle';
import { useAuthStore } from '../store/authStore';

export function LoginPage() {
    usePageTitle('Вход в аккаунт');
    const session = useAuthStore((state) => state.session);
    const setStatus = useAuthStore((state) => state.setStatus);

    // При смене сессии форма перемонтируется: после входа очищается пароль,
    // после выхода – все поля, а e-mail и галочка берутся из активной сессии.
    const formKey = session === null ? 'guest' : `${session.email}:${session.loggedInAt}`;

    function handleRegister(): void {
        setStatus('Демо-режим: регистрация не подключена', 'info');
    }

    return (
        <section className="auth-card" aria-labelledby="auth-title">
            <h1 id="auth-title">Войти в аккаунт</h1>
            <p className="auth-lead">Введите e-mail и пароль или выберите соцсеть.</p>

            <SessionBanner />
            <SocialButtons />

            <p className="divider">
                <span>или по e-mail</span>
            </p>

            <LoginForm key={formKey} />

            <p className="auth-footnote">
                Нет аккаунта?{' '}
                <button type="button" className="link-button" onClick={handleRegister}>
                    Зарегистрироваться
                </button>
            </p>
        </section>
    );
}
