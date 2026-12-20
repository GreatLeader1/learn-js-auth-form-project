import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import { useAuthStore } from './store/authStore';
import './style.css';

// Поднимаем сохранённую сессию до первого рендера, чтобы форма сразу показала баннер и e-mail.
useAuthStore.getState().restoreSession();

const rootElement = document.getElementById('root');
if (rootElement === null) {
    throw new Error('Не найден корневой элемент #root');
}

createRoot(rootElement).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
