import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget =
    env.DEV_BACKEND_TARGET ||
    env.VITE_BACKEND_TARGET ||
    'https://popcorn-clothing-pungent.ngrok-free.dev/DiaWell_backend'
  const proxyPrefix = env.VITE_API_BASE_URL?.startsWith('/')
    ? env.VITE_API_BASE_URL.replace(/\/+$/, '')
    : '/diawell_backend'

  const backendProxy = {
    [proxyPrefix]: {
      target: backendTarget,
      changeOrigin: true,
      secure: true,
      timeout: 95000,
      proxyTimeout: 95000,
      headers: {
        'ngrok-skip-browser-warning': 'true',
      },
      cookieDomainRewrite: '',
      cookiePathRewrite: {
        '/DiaWell_backend': '/',
        '/diawell_backend': '/',
      },
      rewrite: (path: string) => path.slice(proxyPrefix.length) || '/',
    },
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'DiaWell',
          short_name: 'DiaWell',
          display: 'standalone',
          background_color: '#0B0914',
          theme_color: '#7C3AED',
          icons: [
            {
              src: '/diawell-logo.webp',
              sizes: '512x512',
              type: 'image/webp',
              purpose: 'any maskable',
            },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': resolve(import.meta.dirname, 'src'),
      },
    },
    server: {
      port: 5173,
      strictPort: false,
      proxy: backendProxy,
    },
    preview: {
      proxy: backendProxy,
    },
  }
})
