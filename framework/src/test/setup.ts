import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useAuthStore } from '../store/authStore';

// В jsdom нет matchMedia; подменяем его, чтобы компоненты могли спрашивать про анимации.
function createMatchMedia(matches: boolean): (query: string) => MediaQueryList {
    const mediaQueryList = {
        matches,
        media: '',
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    };
    return (query: string) => {
        mediaQueryList.media = query;
        return mediaQueryList as unknown as MediaQueryList;
    };
}

window.matchMedia = createMatchMedia(false);

afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
    useAuthStore.setState({ session: null, status: null, isLoading: false });
    document.querySelectorAll('.particle').forEach((particle) => {
        particle.remove();
    });
    vi.restoreAllMocks();
});
