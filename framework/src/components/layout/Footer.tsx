import { NavLink } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';

export function Footer() {
    const session = useAuthStore((state) => state.session);

    return (
        <footer className="site-footer">
            <p>© 2026 AuthForm. Учебный проект по курсу «Разработка на JS».</p>
            <nav aria-label="Служебные ссылки">
                <ul className="nav-list">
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
        </footer>
    );
}
