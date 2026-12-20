import { useState } from 'react';

import { socialLoginRequest } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import type { Provider } from '../../types';

interface SocialProvider {
    readonly id: Provider;
    readonly icon: string;
    readonly label: string;
}

const SOCIAL_PROVIDERS: readonly SocialProvider[] = [
    { id: 'google', icon: 'G', label: 'Войти через Google' },
    { id: 'github', icon: 'GH', label: 'Войти через GitHub' },
    { id: 'vk', icon: 'VK', label: 'Войти через VK' },
];

export function SocialButtons() {
    const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null);
    const setStatus = useAuthStore((state) => state.setStatus);
    const clearStatus = useAuthStore((state) => state.clearStatus);

    async function handleSocialClick(provider: Provider): Promise<void> {
        if (loadingProvider !== null) {
            return;
        }
        clearStatus();
        setLoadingProvider(provider);
        try {
            const message = await socialLoginRequest(provider);
            setStatus(message, 'info');
        } catch {
            setStatus('Не удалось выполнить вход через соцсеть. Попробуйте ещё раз', 'error');
        } finally {
            setLoadingProvider(null);
        }
    }

    const isBusy = loadingProvider !== null;

    return (
        <section className="social" aria-labelledby="social-title">
            <h2 id="social-title" className="visually-hidden">
                Войти через соцсети
            </h2>

            {SOCIAL_PROVIDERS.map(({ id, icon, label }) => {
                const isLoading = loadingProvider === id;
                return (
                    <button
                        key={id}
                        type="button"
                        className={`btn btn--social${isLoading ? ' is-loading' : ''}`}
                        data-provider={id}
                        disabled={isBusy}
                        onClick={() => {
                            void handleSocialClick(id);
                        }}
                    >
                        <span className="btn__icon" aria-hidden="true">
                            {icon}
                        </span>
                        <span className="btn__label">{label}</span>
                    </button>
                );
            })}
        </section>
    );
}
