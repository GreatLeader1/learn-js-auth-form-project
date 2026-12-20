import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react()],
    // Относительные пути к ассетам в сборке: dist можно открыть из любой вложенной папки.
    base: './',
});
