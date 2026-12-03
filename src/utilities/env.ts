const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL?.trim() || '/diawell_backend').replace(
  /\/+$/,
  '',
)
const parsedTimeout = Number(import.meta.env.VITE_API_TIMEOUT_MS)

export const appEnv = {
  appName: import.meta.env.VITE_APP_NAME?.trim() || 'DiaWell',
  apiBaseUrl: rawBaseUrl,
  apiTimeoutMs: Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : 30000,
  aiTimeoutMs: 95000,
} as const
