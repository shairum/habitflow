# HabitFlow

HabitFlow — веб-приложение для планирования и трекинга личных привычек с напоминаниями,
статистикой и Telegram-авторизацией.

Репозиторий: https://github.com/shairum/habitflow

## Стек

- Клиент: Vite, React, TypeScript, Tailwind CSS
- Роутинг: react-router-dom
- Данные: TanStack Query, Zustand, REST API
- Формы: react-hook-form, zod
- Графики: Recharts
- Иконки: Phosphor Icons
- Локализация: i18next, react-i18next
- Сервер: Node.js, Express, TypeScript
- БД: Prisma, SQLite
- Бот: grammY
- CI: GitHub Actions

## Структура

```
habitflow/
  client/
    src/
      components/    # ui, layout, habits, charts
      pages/
      hooks/
      utils/
      services/
      store/
      i18n/
      types/
  server/
    prisma/          # схема и миграции
    src/
      routes/
      middleware/
      lib/
      schemas/
      services/
      db/
      types/
  docs/metrics.md    # журнал метрик
  .github/workflows/ # CI
```

## Этап 0

Сделано:

- монорепо с npm workspaces;
- клиент Vite + React + TypeScript;
- Tailwind с палитрой S.H.A.I.R.U.M, Inter, радиусами и тенями;
- Express API с `/api/health`;
- ESLint и Prettier;
- `.env.example` для клиента и сервера;
- CI: lint, typecheck, build;
- базовая проверка клиента и API.

## Этап 1

Сделано:

- Prisma-схема User / Habit / HabitLog / Note / UserAchievement и SQLite;
- авторизация через Telegram Login Widget и безопасный dev-вход;
- JWT в httpOnly-cookie на 7 дней;
- профиль пользователя: чтение, обновление, удаление с подтверждением;
- единый формат ошибок API и валидация через zod;
- healthcheck и 404 для API.

### API этапа 1

| Метод  | Путь                 | Назначение                                       |
| ------ | -------------------- | ------------------------------------------------ |
| GET    | `/api/health`        | Проверка доступности сервера                     |
| POST   | `/api/auth/telegram` | Вход через Telegram или dev-вход                 |
| GET    | `/api/auth/me`       | Текущий пользователь по cookie                   |
| POST   | `/api/auth/logout`   | Выход, очистка cookie                            |
| GET    | `/api/users/me`      | Профиль текущего пользователя                    |
| PATCH  | `/api/users/me`      | Имя, часовой пояс, язык, уведомления, тихие часы |
| DELETE | `/api/users/me`      | Удаление аккаунта и связанных данных             |

Для удаления аккаунта нужно отправить `{"confirm":"подтверждаю"}`.
При `TELEGRAM_DEV_LOGIN=true` сервер создаёт dev-пользователя без Telegram.

## Запуск

Требуется Node.js 20.19+ (рекомендуется 22 LTS).

```powershell
npm install
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
npm run prisma:migrate -w server
npm run dev
```

Клиент: http://localhost:5173
API: http://localhost:3000/api/health

## Скрипты

| Команда                | Назначение                   |
| ---------------------- | ---------------------------- |
| `npm run dev`          | клиент и сервер одновременно |
| `npm run dev:client`   | только Vite                  |
| `npm run dev:server`   | только Express               |
| `npm run build`        | сборка клиента и сервера     |
| `npm run lint`         | ESLint во всех пакетах       |
| `npm run typecheck`    | TypeScript без сборки        |
| `npm run format`       | Prettier                     |
| `npm run format:check` | проверка форматирования      |

В пакете `server` также доступны `prisma:generate`, `prisma:migrate` и `prisma:studio`.

## Переменные окружения

`client/.env`:

- `VITE_API_URL` — базовый путь API, по умолчанию `/api`;
- `VITE_DEV_AUTH` — dev-вход без Telegram.

`server/.env`:

- `NODE_ENV`;
- `PORT`;
- `CLIENT_ORIGIN`;
- `DATABASE_URL`;
- `JWT_SECRET` — не короче 16 символов локально и не короче 32 в production;
- `TELEGRAM_DEV_LOGIN=true` — включает dev-вход только для development;
- параметры Telegram-бота.

Реальные секреты в репозиторий не коммитятся.

## Метрики

- `docs/metrics.md` — журнал замеров производительности по этапам.

## Следующий этап

Этап 2: CRUD привычек, расписание по дням недели и архивирование.
