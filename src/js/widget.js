import { API_BASE_URL } from './config.js';

export default class Widget {
  constructor(container) {
    this.container = container;
  }

  renderLoading() {
    this.container.innerHTML = `
      <div class="widget">
        <div class="header">
          <div class="title">Новости мира кино</div>
          <button class="refresh-btn" disabled>Обновить</button>
        </div>
        <div class="news-list">
          <div class="news-item">
            <h3 class="preload item-title"></h3>
            <div class="item-content">
              <img src="/pic/image3.png" alt="" class="preload item-img">
              <p class="preload item-text"></p>
            </div>
          </div>
          
          <div class="news-item">
            <h3 class="preload item-title"></h3>
            <div class="item-content">
              <img src="/pic/image3.png" alt="" class="preload item-img">
              <p class="preload item-text"></p>
            </div>
          </div>
          
          <div class="news-item">
            <h3 class="preload item-title"></h3>
            <div class="item-content">
              <img src="/pic/image3.png" alt="" class="preload item-img">
              <p class="preload item-text"></p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderNews(news) {
    const newsHTML = news.map(item => `
      <div class="news-item">
            <h3 class="item-title">${item.title}</h3>
            <div class="item-content">
              <img src="${item.image || '/pic/image3.png'}" alt="" class="item-img">
              <p class="item-text">${item.content}</p>
            </div>
          </div>
    `).join('');

    this.container.innerHTML = `
      <div class="widget">
        <div class="header">
          <div class="title">Новости мира кино</div>
          <button class="refresh-btn">Обновить</button>
        </div>
        <div class="news-list">${newsHTML}</div>
      </div>
    `;

    this.container.querySelector('.refresh-btn')
      .addEventListener('click', () => this.loadNews());
  }

  renderError() {
    this.container.innerHTML = `
      <div class="widget">
        <div class="header">
          <div class="title">Новости мира кино</div>
          <button class="refresh-btn">Обновить</button>
        </div>
        <div class="error-message">
          Не удалось загрузить данные<br>
          Проверьте подключение<br>
          и обновите страницу
        </div>
      </div>
    `;

    this.container.querySelector('.refresh-btn')
      .addEventListener('click', () => this.loadNews());
  }

  async loadNews() {
    this.renderLoading();
    
    try {
      const response = await fetch(`${API_BASE_URL}/news`);
      if (!response.ok) throw new Error('Ошибка сервера');
      
      const news = await response.json();
      this.renderNews(news);
    } catch (error) {
      setTimeout(() => this.renderError(), 3000);
    }
  }
}