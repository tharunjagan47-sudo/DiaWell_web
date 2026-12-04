interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean
}

export function isIosBrowser(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }
  const isIphoneOrIpod = /iPhone|iPod/.test(navigator.userAgent)
  if (!isIphoneOrIpod) {
    return false
  }
  const nav = navigator as NavigatorWithStandalone
  const isStandalone =
    Boolean(nav.standalone) || window.matchMedia('(display-mode: standalone)').matches
  return !isStandalone
}
