type MiniApp = {
  ready(): void
  expand(): void
  isVersionAtLeast(version: string): boolean
  disableVerticalSwipes(): void
}

export function connectTelegram() {
  if (!new URLSearchParams(location.hash.slice(1)).has('tgWebAppVersion')) return
  const sdk = document.createElement('script')
  sdk.src = 'https://telegram.org/js/telegram-web-app.js?65'
  sdk.onload = () => {
    const app = (window as Window & { Telegram?: { WebApp?: MiniApp } }).Telegram?.WebApp
    if (!app) return
    app.ready()
    app.expand()
    if (app.isVersionAtLeast('7.7')) app.disableVerticalSwipes()
  }
  document.head.append(sdk)
}
