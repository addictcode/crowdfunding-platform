# Вместе: платформа для краудфандинга с системой наград

Курсовая работа по дисциплине «Интернет-технологии и веб-программирование» (БГУИР, группа 320603).

Авторы публикуют проекты и награды для спонсоров, пользователи поддерживают проекты выбранной суммой и получают награду, обсуждают проект с автором в реальном времени.

## Возможности

| Модуль | Что умеет |
|---|---|
| Аутентификация | регистрация, вход по JWT, роли `user` и `admin`, пароли в bcrypt |
| Проекты | каталог с поиском, фильтрами и сортировкой; создание, изменение и удаление автором или администратором |
| Награды | минимальная сумма и ограниченное количество; добавление, изменение, удаление автором проекта |
| Поддержки | поддержка с наградой или без, изменение суммы и отмена; пересчёт собранной суммы в транзакции |
| Обсуждение | чат проекта на Socket.IO, история в MongoDB, личные сообщения, «печатает...» |

## Стек

React 19, React Router 7, Vite, axios · Node.js 22, Express 5, Sequelize 6, PostgreSQL 16 · Socket.IO 4, Mongoose 9, MongoDB 7 · Docker Compose, nginx.

```
client/        React SPA (pages, components, context, hooks)
controllers/   обработчики REST API
middleware/    проверка JWT и ролей, обработка ошибок
migrations/    история схемы PostgreSQL
models/        модели Sequelize: User, Campaign, Reward, Pledge
routes/        маршруты /auth, /api/campaigns, /api/rewards, /api/pledges
seeders/       демонстрационные данные
tests/         автотесты (node:test)
validators/    проверка входных данных
mongo/         сервис обсуждений: Socket.IO + MongoDB
```

## Запуск в Docker

```bash
git clone https://github.com/addictcode/crowdfunding-platform.git
cd crowdfunding-platform
cp .env.example .env     # задать JWT_SECRET, POSTGRES_PASSWORD, MONGO_PASSWORD
docker compose up --build
```

Приложение: http://localhost, API: http://localhost:3000/health.

## Запуск для разработки

```bash
npm install && npx sequelize-cli db:migrate && npx sequelize-cli db:seed:all && npm run dev   # API, порт 3000
cd mongo && npm install && npm run dev                                                         # чат, порт 3002
cd client && npm install && npm run dev                                                        # клиент, порт 5173
```

В режиме разработки Vite проксирует `/api`, `/auth` и `/socket.io` на серверы, поэтому CORS для браузера не нужен.

## Тестовые учётные записи

| Роль | Email | Пароль |
|---|---|---|
| Администратор | admin@crowdfunding.by | Admin12345 |
| Автор проектов | author@crowdfunding.by | Author12345 |
| Спонсор | backer@crowdfunding.by | Backer12345 |

## Проверка

```bash
npm test   # 13 автотестов: валидация, права доступа, JWT
```

Запросы к API для расширения REST Client лежат в `requests.http`.

## Ветки

Ветки `21`–`28` соответствуют лабораторным работам 1–8, `main` содержит итоговую курсовую работу.
