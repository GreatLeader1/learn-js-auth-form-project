import { Link } from 'react-router-dom';

import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
    usePageTitle('Страница не найдена');

    return (
        <section className="page-card not-found" aria-labelledby="not-found-title">
            <p className="page-eyebrow">Ошибка 404</p>
            <h1 id="not-found-title">Страница не найдена</h1>
            <p className="auth-lead">
                Такого адреса в AuthForm нет. Вернитесь на главную и попробуйте войти ещё раз.
            </p>
            <Link className="btn btn--primary" to="/">
                На главную
            </Link>
        </section>
    );
}
