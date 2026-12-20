import { Link, NavLink } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';

export function Header() {
    const session = useAuthStore((state) => state.session);

    return (
        <header>
            <Link className="logo" to="/" aria-label="AuthForm – на главную">
                AuthForm
            </Link>
            <nav aria-label="Основная навигация">
                <ul className="nav-list">
                    <li>
                        <NavLink to="/" end>
                            Главная
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/about">О проекте</NavLink>
                    </li>
                    {session !== null && (
                        <li>
                            <NavLink to="/profile">Профиль</NavLink>
                        </li>
                    )}
                </ul>
            </nav>
        </header>
    );
}
