// TROCAR A VERSÃO qndo mudar a estratégia de cache: o activate apaga os antigos
const VERSION = 'v4'
const STATIC_CACHE = `wms-static-${VERSION}`
const IMAGE_CACHE = `wms-images-${VERSION}`
const OFFLINE_URL = '/offline.html'
const IMAGE_CACHE_LIMIT = 80

// Arquivos fixos guardados já na instalação (a tela offline e o que ela usa)
const PRECACHE = [OFFLINE_URL, '/wms_logo_offline.png', '/icons/icon-192x192.png']

// Em desenvolvimento o código muda sem trocar de nome: nada de cache
const isLocalhost = ['localhost', '127.0.0.1'].includes(self.location.hostname)

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', event => {
  const current = [STATIC_CACHE, IMAGE_CACHE]
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith('wms-') && !current.includes(key))
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

// Código do app (os nomes mudam a cada deploy), fontes, ícones e imagens fixas:
// nunca ficam velhos, então podem vir direto da memória do aparelho
function isStaticAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    /\.(png|jpg|jpeg|svg|webp|woff2?)$/.test(url.pathname)
  )
}

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached

  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE)
    cache.put(request, response.clone())
  }
  return response
}

async function trimCache(cacheName, limit) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map(key => cache.delete(key)))
}

// Fotos públicas do Supabase Storage (produtos e avatar): o nome de cada foto
// muda quando ela é trocada, então a guardada pode aparecer na hora
function isStorageImage(url) {
  return url.pathname.startsWith('/storage/v1/object/public/')
}

// Mostra a foto guardada na hora e atualiza em segundo plano para a próxima vez.
// O <img> pede a foto em modo no-cors, que devolve uma resposta opaca (o Chrome
// conta cada uma como vários MB na cota); buscando em modo cors, o Storage
// responde normalmente e a resposta guardada ocupa só o tamanho da foto
async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(IMAGE_CACHE)
  const cached = await cache.match(request.url)

  const network = fetch(request.url, { mode: 'cors', credentials: 'omit' })
    .then(response => {
      if (response.ok) {
        cache.put(request.url, response.clone())
        event.waitUntil(trimCache(IMAGE_CACHE, IMAGE_CACHE_LIMIT))
      }
      return response
    })
    // Se o modo cors falhar, a foto antiga ou o pedido original do <img>
    // garantem que o card não fica sem imagem
    .catch(() => cached || fetch(request))

  if (cached) {
    event.waitUntil(network)
    return cached
  }
  return network
}

// Páginas: sempre da internet, para nunca mostrar versão antiga. Sem conexão,
// mostra a tela offline
async function networkFirstPage(request) {
  try {
    return await fetch(request)
  } catch {
    return (await caches.match(OFFLINE_URL)) || Response.error()
  }
}

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || isLocalhost) return

  const url = new URL(request.url)

  if (url.origin !== self.location.origin) {
    if (isStorageImage(url)) event.respondWith(staleWhileRevalidate(request, event))
    // Dados do Supabase e outros sites ficam de fora: sempre direto da internet
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request))
    return
  }

  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request))
  }
})

function getNotificationPayload(event) {
  if (!event.data) {
    return null
  }

  try {
    return event.data.json()
  } catch {
    return {
      title: "Where's My Skincare",
      body: event.data.text(),
    }
  }
}

self.addEventListener('push', event => {
  const data = getNotificationPayload(event)

  if (!data) {
    return
  }

  const title = data.title || "Where's My Skincare"
  const options = {
    body: data.body,
    icon: data.icon || '/icons/icon-192x192.png',
    badge: data.badge || '/icons/icon-192x192.png',
    data: {
      url: data.url || '/',
    },
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()

  const targetUrl = new URL(
    event.notification.data?.url || '/',
    self.location.origin
  ).href

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(clientList => {
        for (const client of clientList) {
          if (client.url === targetUrl && 'focus' in client) {
            return client.focus()
          }
        }

        // App já aberto em outra página: leva essa mesma janela até o destino
        const openClient = clientList.find(client => 'navigate' in client)
        if (openClient) {
          return openClient
            .focus()
            .then(client => (client || openClient).navigate(targetUrl))
        }

        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl)
        }

        return undefined
      })
  )
})
