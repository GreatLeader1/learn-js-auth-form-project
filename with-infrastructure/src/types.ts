export type Provider = 'google' | 'github' | 'vk';

export interface Credentials {
    readonly email: string;
    readonly password: string;
}

export interface SessionData {
    readonly email: string;
    readonly loggedInAt: string;
}

export interface LoadedSession {
    readonly email: string;
    readonly remember: boolean;
}

/** Минимальный интерфейс хранилища, нужный приложению (удобно подменять в тестах). */
export interface KeyValueStorage {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
}

export interface SessionStoragePair {
    readonly local: KeyValueStorage;
    readonly session: KeyValueStorage;
}

export type StatusState = 'info' | 'error' | 'success';

export interface FieldConfig {
    readonly input: HTMLInputElement;
    readonly error: HTMLElement;
    readonly validate: (value: string) => string;
}

export interface ParticleOptions {
    readonly className: string;
    readonly color?: string;
    readonly duration: readonly [min: number, max: number];
    readonly delay: readonly [min: number, max: number];
}
