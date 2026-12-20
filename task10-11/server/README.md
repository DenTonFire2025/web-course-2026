# Zen-Money — сервер (Express + SQLite)

REST API для учёта доходов и расходов. Данные хранятся в SQLite (`database.sqlite`), фильтрация операций выполняется SQL-запросом (`WHERE`).

## Установка и запуск

```bash
cd task10-11/server
npm install
npm start          # то же самое, что node server.js
```

Сервер слушает порт **3001**: http://localhost:3001

## База данных

Файл `database.sqlite` в git не коммитится (см. `.gitignore`). Он создаётся **автоматически при первом запуске**: `db.js` открывает (создаёт) файл, выполняет `CREATE TABLE IF NOT EXISTS` для таблиц `categories` и `transactions` и, если таблица `categories` пустая, добавляет стартовые категории «Еда», «Транспорт» (expense) и «Зарплата» (income). Чтобы начать с чистой базы — остановите сервер и удалите `database.sqlite`.

## Структура

| Файл | Назначение |
|---|---|
| `server.js` | точка входа: `express.json()`, `cors()`, подключение роутеров, 404 и обработчик ошибок |
| `db.js` | подключение к SQLite, создание таблиц, стартовые категории (одно соединение на всё приложение) |
| `validation.js` | серверная валидация тела запроса и query-параметров |
| `routes/categories.js` | `GET /categories`, `POST /categories` |
| `routes/transactions.js` | `GET/POST /transactions`, `GET/PUT/DELETE /transactions/:id` |

## API

| Метод | Роут | Что делает | Статусы |
|---|---|---|---|
| GET | `/categories` | все категории | 200, 500 |
| POST | `/categories` | создать категорию `{ name, type }` | 201, 400, 500 |
| GET | `/transactions` | операции; фильтры `?category_id=`, `?type=income\|expense`, `?from=YYYY-MM-DD&to=YYYY-MM-DD` | 200, 400, 500 |
| GET | `/transactions/:id` | одна операция (дополнительно, для лабораторной 12–13) | 200, 400, 404, 500 |
| POST | `/transactions` | создать операцию `{ amount, category_id, date, comment? }` | 201, 400, 500 |
| PUT | `/transactions/:id` | обновить операцию | 200, 400, 404, 500 |
| DELETE | `/transactions/:id` | удалить операцию | 200, 400, 404, 500 |

Ошибки всегда возвращаются в виде `{ "error": "текст" }`.

Валидация на сервере: `amount` — число > 0; `category_id` — существующая категория; `date` — реальная дата `YYYY-MM-DD`; `comment` — необязательная строка до 200 символов; `name` категории не пустое; `type` — только `income` или `expense`.

## Проверка без фронтенда

Полный лог запросов всех типов (GET / POST / PUT / DELETE, в том числе ошибки 400 и 404) — в файле [`api-test-log.md`](api-test-log.md).

Примеры (bash / Git Bash):

```bash
curl http://localhost:3001/categories
curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d '{"amount":25.5,"category_id":1,"date":"2026-12-05","comment":"Продукты"}'
curl "http://localhost:3001/transactions?type=expense&from=2026-12-01"
curl -X PUT http://localhost:3001/transactions/1 -H "Content-Type: application/json" -d '{"amount":30,"category_id":1,"date":"2026-12-06"}'
curl -X DELETE http://localhost:3001/transactions/1
```
