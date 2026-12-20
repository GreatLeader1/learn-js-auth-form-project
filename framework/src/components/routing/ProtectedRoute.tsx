import { Navigate, Outlet } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';

// Пускает дальше только с активной сессией, иначе возвращает на форму входа.
export function ProtectedRoute() {
    const session = useAuthStore((state) => state.session);

    if (session === null) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
