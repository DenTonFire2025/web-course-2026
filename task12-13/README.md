# Лабораторная 12–13. Zen-Money на Next.js со своим API

Проект `zen-money-next`: учёт доходов и расходов на Next.js (App Router, JavaScript). Бэкенд из лабораторной 10–11 (Express + SQLite) перенесён внутрь Next.js как **Route Handlers** в `app/api/`, база — та же SQLite через `better-sqlite3`.

- Деплой: <https://zen-money-next-alpha.vercel.app>
- Репозиторий: <https://github.com/DenTonFire2025/web-course-2026/tree/main/task12-13>

## Запуск локально

```bash
cd task12-13
npm install
npm run dev        # http://localhost:3000
```

Продакшен-сборка: `npm run build`, затем `npm start`.
Файл базы `database.sqlite` создаётся автоматически при первом запросе к API (таблицы + стартовые категории) и в git не коммитится.

## Структура

```
app/
  layout.js                      общий layout: шапка с навигацией (next/link)
  page.js                        /  — сводка, фильтры, список операций
  add/page.js                    /add — форма добавления операции и категории
  transaction/[id]/page.js       /transaction/:id — детали, редактирование, удаление
  api/
    categories/route.js          GET, POST      /api/categories
    transactions/route.js        GET, POST      /api/transactions  (фильтры из searchParams)
    transactions/[id]/route.js   GET, PUT, DELETE  /api/transactions/:id
components/                      Nav, Summary, Filters, TransactionList, TransactionForm, CategoryForm, Message
lib/
  db.js                          одно подключение к SQLite для всех route handlers
  validation.js                  серверная валидация (перенесена из Express)
  transactions.js                общие SQL-запросы (SELECT с JOIN, сборка WHERE для фильтров)
  http.js                        ответ-ошибка { error }, безопасный разбор JSON
  api.js                         fetch-функции для клиентских компонентов (относительные пути /api/...)
  format.js                      форматирование сумм/дат, подсчёт сводки
```

## API (те же 6 сценариев, что в Express + получение одной операции)

| Метод | Адрес | Что делает |
|---|---|---|
| GET | `/api/categories` | все категории |
| POST | `/api/categories` | создать категорию `{ name, type }` |
| GET | `/api/transactions?category_id=&type=&from=&to=` | операции, фильтрация в SQL (`WHERE`) |
| POST | `/api/transactions` | создать операцию `{ amount, category_id, date, comment? }` |
| GET | `/api/transactions/:id` | одна операция (для страницы `/transaction/[id]`) |
| PUT | `/api/transactions/:id` | обновить операцию |
| DELETE | `/api/transactions/:id` | удалить операцию |

Статусы как в Express-версии: 400 — ошибка валидации, 404 — нет операции с таким id, 500 — ошибка сервера. Тело ошибки — `{ "error": "..." }`.

## CSR, SSR и SSG в этом проекте

**SSG** (статическая генерация) — HTML страницы создаётся один раз при `npm run build`. Так собираются `/` и `/add` (в выводе сборки они помечены `○ Static`): сервер отдаёт готовую «оболочку» — шапку, формы, заголовки.
**CSR** (рендер на клиенте) — данные загружает уже браузер: компоненты с `"use client"` после загрузки страницы вызывают `fetch('/api/...')` в `useEffect` и перерисовываются. У меня так загружаются все операции и категории, потому что они постоянно меняются и не могут быть «вшиты» в HTML при сборке.
**SSR** (рендер на сервере при каждом запросе) — страница `/transaction/[id]` помечена `ƒ Dynamic`: id заранее неизвестен, поэтому HTML-оболочка собирается на сервере при запросе, а сами данные операции — опять через CSR. Полноценный SSR с данными (серверный компонент, который сам читает БД) в проекте не используется.

## Чем API routes похожи на Express и чем отличаются

**Похоже:** и там, и там функция получает HTTP-запрос и возвращает ответ со статусом и JSON; один и тот же SQL, валидация и коды 400/404/500. `router.get('/:id', ...)` в Express соответствует функции `GET` в файле `app/api/transactions/[id]/route.js`, `req.query` → `request.nextUrl.searchParams`, `req.params` → `await context.params`, `res.status(404).json(...)` → `Response.json(..., { status: 404 })`.
**Отличается:** в Express адреса задаются в коде (`app.use('/transactions', router)`), а в Next.js — структурой папок. Express — отдельный процесс на своём порту (3001), и фронтенду нужен CORS. API routes — часть того же приложения: тот же порт, относительные пути `/api/...`, без CORS. Деплоится всё одним проектом: на Vercel каждый route handler становится serverless-функцией, а не постоянно работающим сервером.

## Деплой на Vercel

1. <https://vercel.com> → войти через GitHub → **Add New… → Project** → выбрать репозиторий `web-course-2026`.
2. **Root Directory** → `task12-13` (проект лежит в подпапке). Framework Preset определится сам — Next.js.
3. **Deploy**. После сборки ссылка вида `https://<имя>.vercel.app` — вставить в начало этого README.

### Наблюдение: SQLite на Vercel

На Vercel файловая система доступна только для чтения, писать можно лишь в `/tmp`, поэтому в `lib/db.js` путь к базе на Vercel — `/tmp/database.sqlite` (переменная окружения `VERCEL`). При этом `/tmp` у каждой serverless-функции свой и временный: после простоя, нового деплоя или при запросе к другому экземпляру функции база создаётся заново, остаются только стартовые категории.

_Что я увидел на практике:_ ЗАПОЛНИТЬ ПОСЛЕ ДЕПЛОЯ (например: «добавленная операция видна сразу, но через ~N минут без запросов список снова пустой» или «после редеплоя данные пропали»).

Вывод: для настоящего продакшена нужна внешняя БД (например, Turso/libSQL, Postgres от Neon или Supabase), а SQLite-файл подходит для локальной разработки.
