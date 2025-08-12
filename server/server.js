const Koa = require('koa');
const Router = require('koa-router');
const slow = require('koa-slow');
const serve = require('koa-static');
const send = require('koa-send');
const cors = require('@koa/cors');
const path = require('path');

const app = new Koa();
const router = new Router();

app.use(cors({
  origin: 'http://localhost:8080' // Явно разрешаем фронтенд-порт
}));

// Middleware для задержки ответа
router.get('/news', slow({
  delay: 3000 // Задержка 3 секунды
}), async (ctx) => {
  ctx.body = [
    { id: 1, title: 'Новый фильм Марвел выходит на экраны', content: 'Содержание новости 1...' },
    { id: 2, title: 'Оскар 2023: главные номинанты', content: 'Содержание новости 2...' },
    { id: 3, title: 'Съемки новой части "Аватара" завершены', content: 'Содержание новости 3...' }
  ];
});

app.use(router.routes());
app.use(serve(path.resolve(__dirname, '../dist'))); // Обслуживание статики

// Обслуживание статики из папки dist
app.use(serve(path.resolve(__dirname, '../dist')));

// Fallback для SPA и обслуживание sw.js
app.use(async (ctx) => {
  if (ctx.path === '/sw.js') {
    await send(ctx, 'sw.js', { root: path.resolve(__dirname, '../dist') });
  } else {
    await send(ctx, 'index.html', { root: path.resolve(__dirname, '../dist') });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});