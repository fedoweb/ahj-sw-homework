import App from './js/app';
import './css/style.css'

// Регистрация Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered:', registration);
      })
      .catch(error => {
        console.log('SW registration failed:', error);
      });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const newsContainer = document.querySelector('.app');
  const app = new App(newsContainer);
  app.init();
});