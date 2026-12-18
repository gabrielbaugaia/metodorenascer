// Service Worker — somente notificações push.
// v9: o cache offline foi removido; as páginas agora vêm sempre do servidor.
// Mantém o mesmo endereço (/sw.js) para que as inscrições de push existentes continuem válidas.

self.addEventListener('install', function() {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      // Remove os caches criados pelas versões anteriores deste service worker.
      return Promise.all(
        cacheNames
          .filter(function(name) {
            return name.indexOf('gb-consultoria-cache') === 0 || name.indexOf('renascer') === 0;
          })
          .map(function(name) {
            return caches.delete(name);
          })
      );
    }).then(function() {
      return clients.claim();
    })
  );
});

// Push notification handlers
self.addEventListener('push', function(event) {
  console.log('[SW] Push recebido:', event);
  
  let data = {
    title: 'Método Gabriel Baú',
    body: 'Você tem uma nova notificação!',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: 'default'
  };
  
  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (e) {
      data.body = event.data.text();
    }
  }
  
  const options = {
    body: data.body,
    icon: data.icon || '/favicon.ico',
    badge: data.badge || '/favicon.ico',
    tag: data.tag || 'default',
    data: data.data || {},
    vibrate: [100, 50, 100],
    actions: data.actions || []
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  console.log('[SW] Notificação clicada:', event);
  event.notification.close();
  
  const baseUrl = event.notification.data?.url || '/area-cliente';
  const urlToOpen = baseUrl + (baseUrl.includes('?') ? '&' : '?') + 'notif=1';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(function(clientList) {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            client.navigate(urlToOpen);
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});
