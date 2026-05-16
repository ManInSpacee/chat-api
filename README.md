# Chat API

Учебный проект по изучению протокола WebSocket с использованием библиотеки Socket.IO. Реализован чат с комнатами, авторизацией через JWT и сохранением истории сообщений в БД.

## Стек

- Node.js / TypeScript
- Express 5
- Socket.IO
- PostgreSQL
- Prisma (ORM)
- Docker

## Библиотеки

- `socket.io` — WebSocket сервер с комнатами и событиями
- `jsonwebtoken` — генерация и верификация JWT токенов
- `bcrypt` — хеширование паролей
- `cookie-parser` — чтение httpOnly cookies из запроса
- `cookie` — парсинг cookies в Socket.IO middleware

## HTTP эндпоинты

| Метод | Путь           | Доступ    | Описание                          |
| ----- | -------------- | --------- | --------------------------------- |
| POST  | /auth/register | Публичный | Регистрация нового пользователя   |
| POST  | /auth/login    | Публичный | Вход в аккаунт                    |
| POST  | /auth/refresh  | Публичный | Обновление access токена          |
| POST  | /auth/logout   | Публичный | Выход — очистка cookies           |
| GET   | /auth/me       | Приватный | Получить данные текущего юзера    |

### POST /auth/register

```json
{
  "name": "Имя",
  "email": "user@example.com",
  "password": "secret"
}
```

### POST /auth/login

```json
{
  "email": "user@example.com",
  "password": "secret"
}
```

## Socket.IO события

Все события требуют авторизации — `accessToken` в httpOnly cookie проверяется в Socket.IO middleware при подключении.

| Событие        | Направление     | Описание                                                    |
| -------------- | --------------- | ----------------------------------------------------------- |
| `connection`   | server          | Глобальное событие подключения клиента                      |
| `disconnect`   | server          | Глобальное событие отключения клиента                       |
| `join-room`    | client → server | Подключение к комнате по имени, создание если не существует |
| `history`      | server → client | История сообщений комнаты после `join-room` (старые сверху) |
| `send-message` | client → server | Отправка сообщения в текущую комнату                        |
| `message`      | server → client | Новое сообщение для всех участников комнаты                 |
| `error`        | server → client | Сообщение об ошибке (например, не подключён к комнате)      |

### join-room

Payload — название комнаты строкой:

```
"general"
```

### send-message

Payload — текст сообщения строкой:

```
"Привет!"
```

## Структура проекта

```
src/
  controllers/   — обработка req/res, вызов сервисов
  services/      — бизнес-логика (auth, chat)
  repositories/  — запросы к БД через Prisma (user, room, message)
  routes/        — регистрация HTTP эндпоинтов
  middleware/    — authMiddleware для приватных HTTP роутов
  sockets/       — инициализация Socket.IO и обработчики событий
  types/         — TypeScript интерфейсы и расширение типа Request
  errors/        — кастомный класс AppError
  lib/           — инициализация Prisma клиента
  config.ts      — валидация переменных окружения при старте
  app.ts         — настройка Express
  server.ts      — создание HTTP сервера, подключение Socket.IO, запуск
prisma/
  schema.prisma  — схема БД (User, Room, Message)
```

В отличие от auth-api, в `server.ts` создаётся отдельный HTTP сервер через `http.createServer(app)` — он нужен чтобы передать его в Socket.IO для перехвата WebSocket upgrade запросов.
