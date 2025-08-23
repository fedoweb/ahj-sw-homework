const CACHE_NAME = 'news-widget-v1';
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/bundle.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_CACHE_URLS))
      .catch(error => {
        console.error('Cache installation failed:', error);
        // Пропускаем этап установки при ошибке
        self.skipWaiting();
      })
  );
});

self.addEventListener('activate', event => {
  console.log('Service Worker activating');
  event.waitUntil(
    caches.keys().then(keys => 
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  
  // Обработка главной страницы
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('/index.html')
        .then(cached => cached || fetch(event.request))
    );
    return;
  }
  
  // Для /news: только сеть, без кеширования
  if (url.pathname === '/news') {
    event.respondWith(
      fetch(event.request)
        .catch(() => {
          return new Response(JSON.stringify({
            error: 'Network error'
          }), {
            headers: { 'Content-Type': 'application/json' }
          });
        })
    );
    return;
  }
  
  // Стратегия: Cache First для статики
  if (STATIC_CACHE_URLS.some(staticUrl => url.pathname === staticUrl)) {
    event.respondWith(
      caches.match(event.request)
        .then(cached => cached || fetch(event.request))
    );
    return;
  }
});