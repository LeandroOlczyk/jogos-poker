import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Sem isso, o Node pode escutar só no IPv6 (::1) e o encaminhamento de porta
    // do Dev Container (que usa 127.0.0.1) recebe uma resposta vazia.
    host: '127.0.0.1',
  },
});
