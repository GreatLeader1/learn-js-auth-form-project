import { StrictMode } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Snowfall } from './Snowfall';

describe('Snowfall', () => {
    it('создаёт 30 снежинок и убирает их при размонтировании', () => {
        const { unmount } = render(
            <StrictMode>
                <Snowfall />
            </StrictMode>,
        );
        expect(document.querySelectorAll('.particle')).toHaveLength(30);

        unmount();
        expect(document.querySelectorAll('.particle')).toHaveLength(0);
    });

    it('не создаёт снежинки при включённом prefers-reduced-motion', () => {
        vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);

        const { unmount } = render(<Snowfall />);
        expect(document.querySelectorAll('.particle')).toHaveLength(0);
        unmount();
    });
});
