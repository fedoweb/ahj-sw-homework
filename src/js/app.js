import Widget from './widget.js';

export default class App {
  constructor(container) {
    this.container = container;
    this.widget = new Widget(this.container);
  }

  init() {
    this.widget.loadNews();
  }
}