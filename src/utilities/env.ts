const DEFAULT_NGROK_BACKEND =
  (import.meta.env.VITE_BACKEND_TARGET?.trim() ||
    'https://popcorn-clothing-pungent.ngrok-free.dev/DiaWell_backend').replace(/\/+$/, '')

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? ''
const isLocalBrowser =
  typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname)

const fallbackBaseUrl =
  import.meta.env.DEV || isLocalBrowser ? '/diawell_backend' : DEFAULT_NGROK_BACKEND

const rawBaseUrl = (
  configuredBaseUrl.startsWith('http://') || configuredBaseUrl.startsWith('https://')
    ? configuredBaseUrl
    : configuredBaseUrl && (import.meta.env.DEV || isLocalBrowser)
      ? configuredBaseUrl
      : fallbackBaseUrl
).replace(/\/+$/, '')

const parsedTimeout = Number(import.meta.env.VITE_API_TIMEOUT_MS)

export const appEnv = {
  appName: import.meta.env.VITE_APP_NAME?.trim() || 'DiaWell',
  apiBaseUrl: rawBaseUrl,
  ngrokBackendUrl: DEFAULT_NGROK_BACKEND,
  apiTimeoutMs: Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : 30000,
  aiTimeoutMs: 95000,
} as const
