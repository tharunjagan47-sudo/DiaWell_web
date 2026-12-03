import { appEnv } from '@/utilities/env'

/**
 * Normalizes backend image paths, localhost/emulator URLs, or base64 strings
 * so avatars and uploaded food/profile media load cleanly inside any browser.
 */
export function resolveMediaUrl(
  photoUrlOrPath?: string | null,
  base64Fallback?: string | null,
): string | null {
  const cleanPath = photoUrlOrPath?.trim()
  if (cleanPath) {
    if (
      cleanPath.startsWith('data:image/') ||
      cleanPath.startsWith('blob:') ||
      cleanPath.startsWith(appEnv.apiBaseUrl + '/')
    ) {
      return cleanPath
    }

    // Rewrite absolute backend URLs (e.g. http://127.0.0.1/DiaWell_backend/upload/...)
    // through the active same-origin proxy base path when available.
    const backendSegmentMatch = cleanPath.match(/\/diawell_backend\/(.+)$/i)
    if (backendSegmentMatch?.[1]) {
      return `${appEnv.apiBaseUrl}/${backendSegmentMatch[1].replace(/^\/+/, '')}`
    }

    if (/^https?:\/\//i.test(cleanPath)) {
      return cleanPath
    }

    return `${appEnv.apiBaseUrl}/${cleanPath.replace(/^\/+/, '')}`
  }

  const rawBase64 = base64Fallback?.trim()
  if (!rawBase64) {
    return null
  }

  if (rawBase64.startsWith('data:image/')) {
    return rawBase64
  }

  return `data:image/jpeg;base64,${rawBase64}`
}
