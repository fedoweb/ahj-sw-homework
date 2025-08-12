const CACHE_NAME = 'news-widget-v1';
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/bundle.js',
  '/css/style.css'
];

self.addEventListener('install', event => {
  console.log('Service Worker installing');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_CACHE_URLS))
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

  // Для данных (/news) используем Network First
  else if (event.request.url.includes('/news')) {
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
  }
});