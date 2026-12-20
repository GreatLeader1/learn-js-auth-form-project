import { useEffect } from 'react';

import { startSnow } from '../../lib/particles';

// Снег – не часть разметки: частицы создаются в body и убираются при размонтировании.
export function Snowfall() {
    useEffect(() => startSnow(), []);
    return null;
}
