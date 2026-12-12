import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages phục vụ site ở /<tên-repo>/, workflow deploy sẽ đặt BASE_PATH.
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
});
