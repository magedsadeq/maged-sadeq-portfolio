import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the built site works at any path, including
// https://<user>.github.io/maged-sadeq-portfolio/
export default defineConfig({
    base: './',
    plugins: [react()],
});
