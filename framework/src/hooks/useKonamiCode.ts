import { useEffect } from 'react';

const KONAMI_CODE = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
] as const;

// Пасхалка: классический код Konami (↑ ↑ ↓ ↓ ← → ← → B A).
export function useKonamiCode(onActivate: () => void): void {
    useEffect(() => {
        let index = 0;

        function handleKeyDown(event: KeyboardEvent): void {
            const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

            if (key === KONAMI_CODE[index]) {
                index += 1;
            } else {
                index = key === KONAMI_CODE[0] ? 1 : 0;
            }

            if (index === KONAMI_CODE.length) {
                index = 0;
                onActivate();
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onActivate]);
}
