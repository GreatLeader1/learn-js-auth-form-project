import { Link, Navigate } from 'react-router-dom';

import { usePageTitle } from '../hooks/usePageTitle';
import { formatDateTime } from '../lib/format';
import { useAuthStore } from '../store/authStore';

export function ProfilePage() {
    usePageTitle('Профиль');
    const session = useAuthStore((state) => state.session);
    const logout = useAuthStore((state) => state.logout);

    if (session === null) {
        return <Navigate to="/" replace />;
    }

    const storageNote = session.remember
        ? 'localStorage – вход сохранится после закрытия браузера'
        : 'sessionStorage – вход действует до закрытия вкладки';

    return (
        <section className="page-card profile-card" aria-labelledby="profile-title">
            <p className="page-eyebrow">Профиль</p>
            <h1 id="profile-title">Личный кабинет</h1>
            <p className="auth-lead">Вы вошли в демо-аккаунт AuthForm.</p>

            <dl className="profile-details">
                <div className="profile-row">
                    <dt>E-mail</dt>
                    <dd>{session.email}</dd>
                </div>
                <div className="profile-row">
                    <dt>Вход выполнен</dt>
                    <dd>{formatDateTime(session.loggedInAt)}</dd>
                </div>
                <div className="profile-row">
                    <dt>Сессия</dt>
                    <dd>{storageNote}</dd>
                </div>
            </dl>

            <div className="profile-actions">
                <button type="button" className="btn btn--primary" onClick={logout}>
                    Выйти
                </button>
                <Link className="btn" to="/">
                    К форме входа
                </Link>
            </div>
        </section>
    );
}
