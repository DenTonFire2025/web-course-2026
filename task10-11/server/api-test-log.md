# Лог проверки API через curl

Сервер запущен командой `npm start` на чистой базе (файл `database.sqlite` удалён перед запуском). Команды — для bash (на Windows — Git Bash). Внизу каждого ответа — HTTP-статус.

### GET /categories — все категории

```bash
curl 'http://localhost:3001/categories'
```

```
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}]
HTTP 200
```

### POST /categories — создать категорию

```bash
curl -X 'POST' 'http://localhost:3001/categories' -H 'Content-Type: application/json' -d '{"name":"Кафе","type":"expense"}'
```

```
{"id":4,"name":"Кафе","type":"expense"}
HTTP 201
```

### POST /categories — ошибка валидации (400)

```bash
curl -X 'POST' 'http://localhost:3001/categories' -H 'Content-Type: application/json' -d '{"name":"","type":"other"}'
```

```
{"error":"Поле name обязательно"}
HTTP 400
```

### POST /transactions — доход

```bash
curl -X 'POST' 'http://localhost:3001/transactions' -H 'Content-Type: application/json' -d '{"amount":1500,"category_id":3,"date":"2026-12-01","comment":"Зарплата за ноябрь"}'
```

```
{"id":1,"amount":1500,"category_id":3,"date":"2026-12-01","comment":"Зарплата за ноябрь","category_name":"Зарплата","type":"income"}
HTTP 201
```

### POST /transactions — расход

```bash
curl -X 'POST' 'http://localhost:3001/transactions' -H 'Content-Type: application/json' -d '{"amount":25.5,"category_id":1,"date":"2026-12-05","comment":"Продукты"}'
```

```
{"id":2,"amount":25.5,"category_id":1,"date":"2026-12-05","comment":"Продукты","category_name":"Еда","type":"expense"}
HTTP 201
```

### POST /transactions — расход без комментария

```bash
curl -X 'POST' 'http://localhost:3001/transactions' -H 'Content-Type: application/json' -d '{"amount":12,"category_id":4,"date":"2026-12-10"}'
```

```
{"id":3,"amount":12,"category_id":4,"date":"2026-12-10","comment":null,"category_name":"Кафе","type":"expense"}
HTTP 201
```

### POST /transactions — отрицательная сумма (400)

```bash
curl -X 'POST' 'http://localhost:3001/transactions' -H 'Content-Type: application/json' -d '{"amount":-5,"category_id":1,"date":"2026-12-05"}'
```

```
{"error":"amount должен быть числом больше 0"}
HTTP 400
```

### POST /transactions — несуществующая категория (400)

```bash
curl -X 'POST' 'http://localhost:3001/transactions' -H 'Content-Type: application/json' -d '{"amount":10,"category_id":999,"date":"2026-12-05"}'
```

```
{"error":"Категория с id=999 не существует"}
HTTP 400
```

### GET /transactions — все операции

```bash
curl 'http://localhost:3001/transactions'
```

```
[{"id":3,"amount":12,"category_id":4,"date":"2026-12-10","comment":null,"category_name":"Кафе","type":"expense"},{"id":2,"amount":25.5,"category_id":1,"date":"2026-12-05","comment":"Продукты","category_name":"Еда","type":"expense"},{"id":1,"amount":1500,"category_id":3,"date":"2026-12-01","comment":"Зарплата за ноябрь","category_name":"Зарплата","type":"income"}]
HTTP 200
```

### GET /transactions?type=expense — фильтр по типу (WHERE c.type = ?)

```bash
curl 'http://localhost:3001/transactions?type=expense'
```

```
[{"id":3,"amount":12,"category_id":4,"date":"2026-12-10","comment":null,"category_name":"Кафе","type":"expense"},{"id":2,"amount":25.5,"category_id":1,"date":"2026-12-05","comment":"Продукты","category_name":"Еда","type":"expense"}]
HTTP 200
```

### GET /transactions?category_id=1 — фильтр по категории

```bash
curl 'http://localhost:3001/transactions?category_id=1'
```

```
[{"id":2,"amount":25.5,"category_id":1,"date":"2026-12-05","comment":"Продукты","category_name":"Еда","type":"expense"}]
HTTP 200
```

### GET /transactions?from=...&to=... — диапазон дат

```bash
curl 'http://localhost:3001/transactions?from=2026-12-04&to=2026-12-31'
```

```
[{"id":3,"amount":12,"category_id":4,"date":"2026-12-10","comment":null,"category_name":"Кафе","type":"expense"},{"id":2,"amount":25.5,"category_id":1,"date":"2026-12-05","comment":"Продукты","category_name":"Еда","type":"expense"}]
HTTP 200
```

### PUT /transactions/2 — обновить

```bash
curl -X 'PUT' 'http://localhost:3001/transactions/2' -H 'Content-Type: application/json' -d '{"amount":30,"category_id":1,"date":"2026-12-06","comment":"Продукты + хлеб"}'
```

```
{"id":2,"amount":30,"category_id":1,"date":"2026-12-06","comment":"Продукты + хлеб","category_name":"Еда","type":"expense"}
HTTP 200
```

### PUT /transactions/999 — нет такой операции (404)

```bash
curl -X 'PUT' 'http://localhost:3001/transactions/999' -H 'Content-Type: application/json' -d '{"amount":30,"category_id":1,"date":"2026-12-06"}'
```

```
{"error":"Операция с id=999 не найдена"}
HTTP 404
```

### DELETE /transactions/3 — удалить

```bash
curl -X 'DELETE' 'http://localhost:3001/transactions/3'
```

```
{"message":"Операция удалена","id":3}
HTTP 200
```

### DELETE /transactions/999 — нет такой операции (404)

```bash
curl -X 'DELETE' 'http://localhost:3001/transactions/999'
```

```
{"error":"Операция с id=999 не найдена"}
HTTP 404
```
