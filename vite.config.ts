import { defineConfig, loadEnv } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Existing local env files continue to work. Only these public values reach the browser.
  for (const [key, value] of Object.entries(env)) if (process.env[key] === undefined) process.env[key] = value;
  return {
    server: { port: 3000, host: '127.0.0.1' },
    preview: { port: 3000, host: '127.0.0.1' },
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    define: {
      'process.env.NEXT_PUBLIC_CONVEX_URL': JSON.stringify(env.VITE_CONVEX_URL || env.NEXT_PUBLIC_CONVEX_URL),
      'process.env.NEXT_PUBLIC_APP_URL': JSON.stringify(env.VITE_APP_URL || env.NEXT_PUBLIC_APP_URL || (mode === 'production' ? 'https://resumely.tech' : 'http://localhost:3000')),
    },
    plugins: [
      tailwindcss(),
      tanstackStart(),
      ...(process.env.VERCEL ? [(await import('nitro/vite')).nitro({
        preset: 'vercel',
        // The parser resolves worker/renderer files relative to its own package.
        traceDeps: ['pdf-parse-new*'],
      })] : []),
      react(),
    ],
    ssr: { external: ['pdf-parse-new', 'better-sqlite3'] },
  };
});
