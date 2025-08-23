const Koa = require('koa');
const Router = require('koa-router');
const slow = require('koa-slow');
const serve = require('koa-static');
const send = require('koa-send');
const cors = require('@koa/cors');
const path = require('path');
const { faker } = require('@faker-js/faker');

function generateNews(count = 3) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: faker.lorem.sentence(),
    content: faker.lorem.paragraphs(2),
    //image: ``,
  }));
}

const app = new Koa();
const router = new Router();

const newLocal = app.use(cors({
  origin: '*',
  credentials: true
}));

// Middleware для задержки ответа
router.get('/news', slow({
  delay: 3000 
}), async (ctx) => {
  ctx.body = generateNews(3);
});

app.use(router.routes());

// Обслуживание статики из папки dist
app.use(serve(path.resolve(__dirname, '../dist')));

// Fallback для SPA и обслуживание sw.js
// app.use(async (ctx) => {
//   if (ctx.path === '/sw.js') {
//     await send(ctx, 'sw.js', { root: path.resolve(__dirname, '../dist') });
//   } else {
//     await send(ctx, 'index.html', { root: path.resolve(__dirname, '../dist') });
//   }
// });

// Fallback для SPA
app.use(async (ctx) => {
  if (ctx.path.startsWith('/api')) {
    // Пропускаем API-маршруты
    return;
  }
  await send(ctx, 'index.html', { root: path.resolve(__dirname, '../dist') });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});