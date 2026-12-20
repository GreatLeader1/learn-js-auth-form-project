import { useCallback, useRef } from 'react';
import type { MouseEvent } from 'react';
import { Outlet } from 'react-router-dom';

import { useKonamiCode } from '../../hooks/useKonamiCode';
import { launchConfetti } from '../../lib/particles';
import { useAuthStore } from '../../store/authStore';
import { Snowfall } from '../effects/Snowfall';
import { Footer } from './Footer';
import { Header } from './Header';

export function AppLayout() {
    const mainRef = useRef<HTMLElement>(null);
    const setStatus = useAuthStore((state) => state.setStatus);

    const handleKonami = useCallback(() => {
        launchConfetti();
        setStatus('Секретный режим включён. Вы знаете классику!', 'success');
    }, [setStatus]);
    useKonamiCode(handleKonami);

    // Обычный якорь #main сломал бы HashRouter, поэтому фокус ставим вручную.
    function handleSkipLink(event: MouseEvent<HTMLAnchorElement>): void {
        event.preventDefault();
        mainRef.current?.focus();
    }

    return (
        <>
            <a className="skip-link" href="#main" onClick={handleSkipLink}>
                Перейти к содержимому
            </a>
            <Header />
            <main id="main" ref={mainRef} tabIndex={-1}>
                <Outlet />
            </main>
            <Footer />
            <Snowfall />
        </>
    );
}
