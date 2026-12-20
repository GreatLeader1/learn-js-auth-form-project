import { useAuthStore } from '../../store/authStore';

export function SessionBanner() {
    const session = useAuthStore((state) => state.session);
    const logout = useAuthStore((state) => state.logout);

    if (session === null) {
        return null;
    }

    return (
        <div className="session-banner">
            <span>Вы вошли как {session.email}</span>
            <button type="button" className="btn" onClick={logout}>
                Выйти
            </button>
        </div>
    );
}
