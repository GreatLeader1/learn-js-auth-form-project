import type { ParticleOptions } from '../types';
import { pick, random } from './utils';

export const CONFETTI_COLORS = ['#ffd23f', '#ff8fb1', '#7be0ad', '#c9b6ff', '#ffffff'] as const;

const SNOW_COUNT = 30;
const CONFETTI_COUNT = 70;
const SNOW_DURATION = [8, 16] as const;
const SNOW_DELAY = [-16, 0] as const;
const CONFETTI_DURATION = [2, 4] as const;
const CONFETTI_DELAY = [0, 0.8] as const;

export function prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Создаёт квадратик-частицу; движением управляет CSS через переменные.
function spawnParticle({ className, color, duration, delay }: ParticleOptions): HTMLSpanElement {
    const particle = document.createElement('span');
    particle.className = className;
    particle.setAttribute('aria-hidden', 'true');
    particle.style.setProperty('--x', `${String(random(0, 98))}vw`);
    particle.style.setProperty('--size', `${String(random(6, 14))}px`);
    particle.style.setProperty('--drift', `${String(random(-80, 80))}px`);
    particle.style.setProperty('--duration', `${String(random(...duration))}s`);
    particle.style.setProperty('--delay', `${String(random(...delay))}s`);
    if (color !== undefined) {
        particle.style.setProperty('--color', color);
    }
    document.body.append(particle);
    return particle;
}

// Возвращает функцию очистки, чтобы эффект React мог убрать снег при размонтировании.
export function startSnow(count: number = SNOW_COUNT): () => void {
    if (prefersReducedMotion()) {
        return () => undefined;
    }
    const particles: HTMLSpanElement[] = [];
    for (let i = 0; i < count; i += 1) {
        particles.push(
            spawnParticle({
                className: 'particle',
                duration: SNOW_DURATION,
                delay: SNOW_DELAY,
            }),
        );
    }
    return () => {
        for (const particle of particles) {
            particle.remove();
        }
    };
}

export function launchConfetti(count: number = CONFETTI_COUNT): void {
    if (prefersReducedMotion()) {
        return;
    }
    for (let i = 0; i < count; i += 1) {
        const piece = spawnParticle({
            className: 'particle particle--confetti',
            color: pick(CONFETTI_COLORS),
            duration: CONFETTI_DURATION,
            delay: CONFETTI_DELAY,
        });
        piece.addEventListener(
            'animationend',
            () => {
                piece.remove();
            },
            { once: true },
        );
    }
}
