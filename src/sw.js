const CACHE_NAME = 'news-widget-v2';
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
  // Обработка главной страницы
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('/index.html')
        .then(cached => cached || fetch(event.request))
    );
    return;
  }
  
  // Стратегия: Cache First для статики
  if (STATIC_CACHE_URLS.some(url => event.request.url.includes(url))) {
    event.respondWith(
      caches.match(event.request)
        .then(cached => cached || fetch(event.request))
    );
  }

  // Для данных (/news) используем Network First с кешированием
  if (event.request.url.includes('/news')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Клонируем ответ для кеширования
          const clone = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => {
          return caches.match(event.request)
            .then(cached => cached || new Response(JSON.stringify({
              error: 'Network error'
            }), {
              headers: { 'Content-Type': 'application/json' }
            }));
        })
    );
  }
});