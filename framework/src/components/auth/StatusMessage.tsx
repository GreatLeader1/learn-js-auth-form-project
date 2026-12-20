import { useAuthStore } from '../../store/authStore';

export function StatusMessage() {
    const status = useAuthStore((state) => state.status);

    return (
        <div
            id="form-status"
            className="form-status"
            role="status"
            aria-live="polite"
            data-state={status?.state}
        >
            {status?.message ?? ''}
        </div>
    );
}
