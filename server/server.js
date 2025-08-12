const Koa = require('koa');
const Router = require('koa-router');
const slow = require('koa-slow');
const serve = require('koa-static');
const send = require('koa-send');
const cors = require('@koa/cors');
const path = require('path');
const { faker } = require('@faker-js/faker');

function generateNews(count = 3) {
  return Array.from({ length: count }, (_, i) => {
    return {
      id: i + 1,
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(2),
      //image: `https://picsum.photos/seed/${faker.string.uuid()}/300/200`,
      //date: faker.date.recent({ days: 7 }).toISOString().split('T')[0],
    };
  });
}

const app = new Koa();
const router = new Router();

app.use(cors({
  origin: 'http://localhost:8080' // Явно разрешаем фронтенд-порт
}));

// Middleware для задержки ответа
router.get('/news', slow({
  delay: 5000 
}), async (ctx) => {
  ctx.body = generateNews(3);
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