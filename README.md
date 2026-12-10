# Краудфандинговая платформа — Лабораторные работы №1–2

Серверное приложение на Node.js + Express.js + Sequelize (PostgreSQL). REST API для управления проектами (campaigns) краудфандинговой платформы с системой наград.

## Предметная область

Платформа для краудфандинга (сбор средств на проекты) с системой наград. Ресурс `campaigns` — это проекты, которые собирают средства; каждый проект связан с таблицей `rewards` (награды для спонсоров разного уровня взноса) отношением один-ко-многим.

## Что изменилось в ЛР №2 по сравнению с ЛР №1

Временное хранение данных в массиве (`models/campaigns.model.js`) заменено на PostgreSQL через ORM Sequelize. Маршруты (`routes/`) и их адреса не менялись — изменилась только реализация внутри контроллера: вместо `campaigns.find(...)` теперь `await Campaign.findByPk(...)` и т.д.

## Структура проекта

```
server.js                     # точка входа, подключение к БД + Express
config/config.json            # конфигурация Sequelize (использует DATABASE_URL)
models/index.js                # инициализация Sequelize, автозагрузка моделей
models/campaign.js             # модель Campaign + связь hasMany Reward
models/reward.js               # модель Reward + связь belongsTo Campaign
migrations/                    # история изменений схемы БД
seeders/                       # тестовые данные
routes/campaigns.routes.js     # маршруты /api/campaigns (без изменений с ЛР №1)
controllers/campaigns.controller.js  # CRUD через Sequelize вместо массива
middleware/errorHandler.js     # 404 + глобальный обработчик (+ ошибки Sequelize)
```

## Модели и связь между таблицами

**Campaign** — проект сбора средств: `title`, `description`, `category`, `creator`, `goalAmount`, `currentAmount`, `deadline`, `status` (добавлено отдельной миграцией).

**Reward** — награда за конкретный уровень взноса: `title`, `description`, `minAmount`, `campaignId`.

Связь: `Campaign.hasMany(Reward)` / `Reward.belongsTo(Campaign)` с `onDelete: CASCADE` — при удалении проекта его награды удаляются автоматически на уровне БД.

## Установка и запуск

### 1. База данных

Локально (после установки PostgreSQL):
```bash
createdb crowdfunding_dev
```
Либо создайте бесплатный кластер в [Neon](https://neon.tech) или [Supabase](https://supabase.com) и возьмите оттуда connection string.

### 2. Переменные окружения

Скопируйте `.env.example` в `.env` и укажите свою строку подключения:
```
DATABASE_URL=postgres://USER:PASSWORD@localhost:5432/crowdfunding_dev
```

### 3. Зависимости и схема БД

```bash
npm install
npx sequelize-cli db:migrate    # создать таблицы
npx sequelize-cli db:seed:all   # наполнить тестовыми данными
```

### 4. Запуск сервера

```bash
npm run dev     # режим разработки (nodemon)
npm start       # обычный запуск
```

Сервер поднимается на `http://localhost:3000` и при старте проверяет подключение к БД (`sequelize.authenticate()`).

## Миграции — история изменений схемы

| Файл | Что делает |
|---|---|
| `create-campaign.js` | создаёт таблицу `Campaigns` |
| `create-reward.js` | создаёт таблицу `Rewards` с внешним ключом на `Campaigns` |
| `add-status-to-campaigns.js` | добавляет колонку `status` (`addColumn`) в уже существующую таблицу `Campaigns` |

Откатить последнюю миграцию: `npx sequelize-cli db:migrate:undo`.
Откатить всё: `npx sequelize-cli db:migrate:undo:all`.

## Эндпоинты (без изменений с ЛР №1)

| Метод  | URL                     | Реализация (Sequelize)                          |
|--------|-------------------------|--------------------------------------------------|
| GET    | /api/campaigns          | `Campaign.findAll({ include: Reward })`         |
| GET    | /api/campaigns/:id      | `Campaign.findByPk(id, { include: Reward })`    |
| POST   | /api/campaigns          | `Campaign.create(data, { include: Reward })`    |
| PUT    | /api/campaigns/:id      | `Campaign.update(data, { where: { id } })`      |
| DELETE | /api/campaigns/:id      | `Campaign.destroy({ where: { id } })`           |

`GET /api/campaigns` поддерживает фильтр `?category=`.

## Обработка ошибок

- `404 Not Found` — проект с указанным `id` не найден, либо запрошен несуществующий маршрут.
- `400 Bad Request` — при ручной валидации (обязательные поля) и при ошибках валидации самой модели Sequelize (`SequelizeValidationError`).
- Все ошибки идут через единый error-handling middleware в формате `{ "error": "...", "details": [...] }`.

## Примеры запросов (curl)

```bash
# Список всех проектов (с вложенными наградами)
curl http://localhost:3000/api/campaigns

# Фильтр по категории
curl "http://localhost:3000/api/campaigns?category=tech"

# Один проект
curl http://localhost:3000/api/campaigns/1

# Создать проект (с наградами)
curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{"title":"Новый проект","description":"Описание","goalAmount":100000,"rewards":[{"title":"Спасибо","minAmount":500}]}'

# Обновить проект
curl -X PUT http://localhost:3000/api/campaigns/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Обновлённое название","description":"Новое описание","goalAmount":600000}'

# Удалить проект
curl -X DELETE http://localhost:3000/api/campaigns/1

# Ошибка 404
curl -i http://localhost:3000/api/campaigns/999

# Ошибка 400
curl -i -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" -d '{"title":""}'
```

Готовые запросы для расширения VS Code REST Client — в файле `requests.http`.

## Результаты тестирования

Проверено через curl на реальной PostgreSQL:
- GET /api/campaigns → 200, проекты вместе с вложенными rewards из связанной таблицы
- GET /api/campaigns?category=tech → 200, фильтрация через SQL WHERE
- GET /api/campaigns/:id (существующий/несуществующий) → 200 / 404
- POST /api/campaigns (валидный/невалидный) → 201 (запись реально создаётся в БД) / 400
- PUT /api/campaigns/:id → 200, изменения сохраняются в БД
- DELETE /api/campaigns/:id → 200, проект и его награды удаляются каскадно
- Миграции: `db:migrate` / `db:migrate:undo` отработали в обе стороны
- Сиды: `db:seed:all` наполнил базу 3 проектами и 7 наградами

## Планы на следующие лабораторные работы

- Валидация через отдельную библиотеку (Joi/express-validator).
- Аутентификация и авторизация на основе JWT.
- Отдельные эндпоинты для наград (rewards) и вкладов спонсоров (pledges).
- Интеграция с React-фронтендом из 1 части курса.

## ЛР №7: обсуждение проектов в реальном времени (Socket.IO)

Socket.IO-сервер работает в каталоге `mongo/` на том же порту, что и API на MongoDB (3002): сообщения хранятся в коллекции `messages`. Подключаться могут только вошедшие пользователи: клиент передаёт JWT основного сервера в `handshake.auth.token`, поэтому в `mongo/.env` нужен тот же `JWT_SECRET`, что и в корневом `.env`.

| Файл | Что делает |
|---|---|
| `mongo/socket/index.js` | создаёт `Server` поверх http-сервера, CORS, лимит размера пакета |
| `mongo/socket/auth.js` | middleware `io.use`: проверка JWT при подключении |
| `mongo/socket/chat.js` | события `join`, `leave`, `chat message`, `typing`, `private message`, `disconnect` |
| `mongo/models/Message.js` | схема сообщения (проект, автор, текст, время) |
| `mongo/routes/messages.routes.js` | `GET /api/messages/:campaignId`: история обсуждения |
| `client/src/socket.js` | клиент `socket.io-client`, токен из localStorage |
| `client/src/hooks/useChat.js` | подписки на события, подтверждения, «печатает» |
| `client/src/components/CampaignChat.jsx` | панель обсуждения проекта |

Функции: комната на каждый проект (`campaign:<id>`), история последних 50 сообщений из MongoDB, уведомления о подключении и отключении, список участников комнаты, «печатает...», личные сообщения по `socket.id`, подтверждение получения (acknowledgement), ограничение 500 символов и 5 сообщений за 5 секунд, автоматическое переподключение.

### Запуск

```bash
# 1. основной сервер (PostgreSQL, вход и JWT), порт 3000
npm run dev

# 2. MongoDB API + Socket.IO, порт 3002
cd mongo && npm install && npm run dev

# 3. клиент, порт 5173
cd client && npm install && npm run dev
```

`client/.env`: `VITE_API_URL=http://localhost:3000`, `VITE_CHAT_URL=http://localhost:3002`.

Проверка: открыть http://localhost:5173 в двух окнах (одно обычное, второе в режиме инкогнито), войти разными пользователями, нажать «Обсуждение» у одного проекта.

## ЛР №8: запуск в Docker

Всё приложение поднимается одной командой: пять контейнеров в двух сетях.

| Сервис | Образ | Что делает | Порт на хосте |
|---|---|---|---|
| `frontend` | `client/Dockerfile` (node → nginx, многоэтапная сборка) | отдаёт React, проксирует `/api`, `/auth`, `/socket.io` | 80 |
| `backend` | `Dockerfile` | API на PostgreSQL, при старте миграции и сиды | 3000 |
| `chat` | `mongo/Dockerfile` | Socket.IO и история сообщений | только внутри |
| `db` | `postgres:16-alpine` | PostgreSQL, том `pgdata` | только внутри |
| `mongo` | `mongo:7` | MongoDB, том `mongodata` | только внутри |

Сеть `internal` помечена `internal: true`: базы недоступны снаружи и сами не выходят в интернет. Наружу смотрят только `frontend` и `backend` через сеть `public`.

Дополнительно: переменные из `.env`, эндпоинт `/health` и healthcheck у всех сервисов, `depends_on` с `condition: service_healthy`, reverse-proxy на nginx, изоляция сетей.

### Запуск

```bash
cp .env.example .env        # задать JWT_SECRET, POSTGRES_PASSWORD, MONGO_PASSWORD
docker compose up --build   # или docker-compose up --build
```

Открыть http://localhost. Вход: `admin@crowdfunding.by` / `Admin12345` (создаётся сидом). Проверка API: http://localhost:3000/health.

```bash
docker compose ps                 # состояние и healthcheck
docker compose logs -f backend    # логи
docker compose exec db psql -U crowdfunding   # консоль PostgreSQL
docker compose down               # остановить, данные остаются в томах
docker compose down -v            # остановить и удалить данные
```

Образы берутся через зеркало `mirror.gcr.io` (Docker Hub из РБ может быть недоступен), поэтому в `FROM` и `image:` указан полный адрес `mirror.gcr.io/library/...`. Порт 5000 из методички на macOS занят AirPlay, поэтому backend опубликован на 3000.
