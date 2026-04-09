import { defineConfig } from 'vite';

export default defineConfig({
  base: '/moonbeam-del-offboarding/',
  define: {
    global: 'globalThis',
  },
});
