import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/assignment-11-react-dashboard/',
  plugins: [react()],
});
