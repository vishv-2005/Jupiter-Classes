if ('serviceWorker' in navigator && window.isSecureContext) {
  const mode = new URL(document.currentScript.src).searchParams.get('mode')

  async function configureWorker() {
    if (mode !== 'development') {
      await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      return
    }

    const appWorker = new URL('/sw.js', location.origin).href
    const wasControlled = navigator.serviceWorker.controller?.scriptURL === appWorker
    const registrations = await navigator.serviceWorker.getRegistrations()
    await Promise.all(registrations.filter((registration) =>
      [registration.active, registration.waiting, registration.installing].some((worker) => worker?.scriptURL === appWorker),
    ).map((registration) => registration.unregister()))

    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key.startsWith('jupiter-classes-static-')).map((key) => caches.delete(key)))

    // An unregistered worker remains in control until the current page unloads.
    if (wasControlled) location.reload()
  }

  configureWorker().catch((error) => console.error('Service worker setup failed', error))
}
