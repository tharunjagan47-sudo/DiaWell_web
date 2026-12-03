import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget =
    env.DEV_BACKEND_TARGET || env.VITE_BACKEND_TARGET || 'http://127.0.0.1/DiaWell_backend'
  const proxyPrefix = env.VITE_API_BASE_URL?.startsWith('/')
    ? env.VITE_API_BASE_URL.replace(/\/+$/, '')
    : '/diawell_backend'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': resolve(import.meta.dirname, 'src'),
      },
    },
    server: {
      port: 5173,
      strictPort: false,
      proxy: {
        [proxyPrefix]: {
          target: backendTarget,
          changeOrigin: true,
          timeout: 95000,
          proxyTimeout: 95000,
          cookieDomainRewrite: '',
          cookiePathRewrite: {
            '/DiaWell_backend': '/',
            '/diawell_backend': '/',
          },
          rewrite: (path) => path.slice(proxyPrefix.length) || '/',
        },
      },
    },
  }
})
