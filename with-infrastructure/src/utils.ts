export const wait = (ms: number): Promise<void> =>
    new Promise((resolve) => {
        setTimeout(resolve, ms);
    });

export const random = (min: number, max: number): number => Math.random() * (max - min) + min;

export function pick<T>(items: readonly T[]): T {
    const index = Math.floor(Math.random() * items.length);
    const item = items[index];
    if (item === undefined) {
        throw new Error('Нельзя выбрать элемент из пустого массива');
    }
    return item;
}
