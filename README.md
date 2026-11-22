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
- БД: Prisma, PostgreSQL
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

- Prisma-схема User / Habit / HabitLog / Note / UserAchievement и PostgreSQL;
- регистрация и вход по username/паролю, безопасный dev-вход;
- Telegram используется только для привязки уведомлений;
- JWT в httpOnly-cookie на 7 дней;
- профиль пользователя: чтение, обновление, удаление с подтверждением;
- единый формат ошибок API и валидация через zod;
- healthcheck и 404 для API.

### API этапа 1

| Метод  | Путь                          | Назначение                                       |
| ------ | ----------------------------- | ------------------------------------------------ |
| GET    | `/api/health`                 | Проверка доступности сервера                     |
| POST   | `/api/auth/register`          | Регистрация по username и паролю                 |
| POST   | `/api/auth/login`             | Вход по username и паролю                        |
| POST   | `/api/auth/dev-login`         | Dev-вход только в development                    |
| GET    | `/api/auth/me`                | Текущий пользователь по cookie                   |
| POST   | `/api/auth/logout`            | Выход, очистка cookie                            |
| GET    | `/api/users/me`               | Профиль текущего пользователя                    |
| PATCH  | `/api/users/me`               | Имя, часовой пояс, язык, уведомления, тихие часы |
| POST   | `/api/users/me/telegram-link` | Создать 16-символьный код привязки Telegram      |
| DELETE | `/api/users/me`               | Удаление аккаунта и связанных данных             |

Для удаления аккаунта нужно отправить `{"confirm":"подтверждаю"}`.
При `TELEGRAM_DEV_LOGIN=true` доступен `POST /api/auth/dev-login`.

## Этап 2

Сделано:

- CRUD привычек с фильтрами по поиску, категориям и статусу;
- сортировка по стрику, пагинация и расчёт `streak`, `bestStreak`, `doneToday`, `weekProgress`, `totalDone`;
- архивирование и возврат из архива;
- «привычки на сегодня» и CRUD отметок;
- заметки к привычкам;
- проверка допустимости даты отметки: не в будущем, по расписанию и не раньше создания привычки;
- учёт дней недели: `0` — понедельник, `6` — воскресенье; даты и «сегодня» считаются в часовом поясе пользователя.

### API этапа 2

| Метод  | Путь                         | Назначение                                      |
| ------ | ---------------------------- | ----------------------------------------------- |
| GET    | `/api/habits`                | Список привычек с фильтрами и пагинацией        |
| POST   | `/api/habits`                | Создать привычку                                |
| GET    | `/api/habits/:id`            | Привычка и её метрики                           |
| PATCH  | `/api/habits/:id`            | Изменить привычку                               |
| DELETE | `/api/habits/:id`            | Удалить привычку; подтверждение — диалог на UI  |
| POST   | `/api/habits/:id/archive`    | Перевести в архив                               |
| POST   | `/api/habits/:id/unarchive`  | Вернуть из архива                               |
| GET    | `/api/logs/today`            | Привычки, запланированные на сегодня            |
| GET    | `/api/habits/:id/logs`       | Отметки за диапазон `from`–`to`                 |
| PUT    | `/api/habits/:id/logs/:date` | Поставить/обновить отметку `done` или `skipped` |
| DELETE | `/api/habits/:id/logs/:date` | Удалить отметку                                 |
| GET    | `/api/habits/:id/notes`      | Заметки привычки, новые сверху                  |
| POST   | `/api/habits/:id/notes`      | Добавить заметку                                |
| DELETE | `/api/notes/:id`             | Удалить заметку                                 |

`GET /api/habits` принимает `page`, `limit` (до 50), `search`, `category`
(несколько значений через запятую), `status` (`active`, `archived`, `all`)
и `sort` (`streak_desc`, `streak_asc`, `createdAt_desc`, `createdAt_asc`,
`title_asc`, `title_desc`).

## Этап 3

Сделано:

- KPI для главной и активность за текущую неделю;
- статистика за week/month/year с динамикой относительно предыдущего периода;
- timeline по дням или месяцам, категории и топ привычек;
- движок 37 достижений с идемпотентной записью `UserAchievement`;
- последние достижения для профиля;
- unit-тесты стриков и достижений.

### API этапа 3

| Метод | Путь                       | Назначение                             |
| ----- | -------------------------- | -------------------------------------- |
| GET   | `/api/stats/kpi`           | KPI главной: привычки, сегодня, неделя |
| GET   | `/api/stats/activity`      | Активность за текущую неделю по дням   |
| GET   | `/api/stats/overview`      | Общий прогресс и динамика за период    |
| GET   | `/api/stats/timeline`      | Точки прогресса по дням или месяцам    |
| GET   | `/api/stats/categories`    | Доли выполнений по категориям          |
| GET   | `/api/stats/top-habits`    | Топ привычек по проценту выполнения    |
| GET   | `/api/achievements`        | Все 37 достижений с прогрессом         |
| GET   | `/api/achievements/recent` | 4 достижения для профиля               |

Для статистики используются `period=week|month|year` и `date=YYYY-MM-DD`;
для `top-habits` дополнительно `limit` (по умолчанию 5). Ответы достижений —
массивы `[{ id, unlocked, unlockedAt?, progress? }]`.

## Этап 4

Сделано:

- роутинг с публичными, приватными и nested modal-маршрутами;
- `ProtectedRoute` с редиректом неавторизованных на `/register`;
- адаптивный layout: Sidebar на desktop, BottomNav на mobile;
- `AuthProvider` на TanStack Query + Zustand и hook `useAuth`;
- dev-вход по флагу `VITE_DEV_AUTH`;
- `QueryState` для loading/error/empty;
- i18n RU/EN с сохранением языка;
- темы light/dark/system с сохранением в localStorage.

Маршруты: `/`, `/habits`, `/habits/:id`, `/stats`, `/profile`, `/settings`,
`/register`, `/login`, `/404`. Модалки: `/habits/new`, `/habits/:id/edit`,
`/profile/edit`.

Для локального входа установите `VITE_DEV_AUTH=true` в `client/.env` и
нажмите «Войти в dev-режиме» на странице регистрации или входа.

## Этап 5

Сделано:

- страницы регистрации и входа по username/паролю;
- отдельное имя, часовой пояс и язык при регистрации;
- dev-вход только в development;
- Telegram Login Widget удалён из входа;
- `POST /auth/register`, `POST /auth/login`, `POST /auth/dev-login`;
- профиль создаётся сразу, отдельной модалки `isNew` больше нет.

## Привязка Telegram

В настройках пользователь нажимает «Привязать Telegram». Сервер создаёт
уникальный код из 16 символов `A-Z0-9` со сроком 15 минут. Пользователь
открывает бота и отправляет этот код или `/start КОД`. Бот сохраняет
`tgId` и `chatId`, после чего код удаляется. Один Telegram-аккаунт можно
привязать только к одному пользователю. `/stop` отвязывает Telegram.

## Этап 6

Сделано:

- KPI-блоки главной из `GET /stats/kpi`;
- «Привычки на сегодня» из `GET /logs/today`;
- optimistic-переключение отметок `PUT/DELETE /habits/:id/logs/:date`;
- график активности недели на Recharts из `GET /stats/activity`;
- меню профиля с переходом в профиль/настройки и выходом;
- loading/error/empty через `QueryState`;
- кнопка добавления привычки.

При переключении чекбокса меняется только объект затронутой привычки в кеше,
а строка списка мемоизирована; остальные строки не перерисовываются.
KPI и график обновляются после успешной мутации.

## Этап 7

Сделано:

- страница «Мои привычки» с карточками, стриками и прогрессом недели;
- поиск с debounce, мультивыбор категорий, сортировка по стрику;
- фильтр «Все / Активные / Архив» и пагинация по 5;
- счётчик «Показано X из Y»;
- создание и редактирование через nested routes и `react-hook-form` + `zod`;
- выбор дней недели, «Каждый день», напоминание и время;
- ConfirmDialog для удаления;
- архивирование и возврат из архива;
- инвалидация списка, Dashboard, статистики и KPI после мутаций.

## Этап 8

Сделано:

- заголовок detail-страницы со статусом, категорией и датой создания;
- кнопки «Изменить», «В архив» / «Вернуть из архива»;
- блоки текущего стрика, лучшего стрика и всего выполнений;
- календарь месяца с сеткой пн–вс, переключением месяцев и статусами
  «выполнено / пропуск / сегодня / будущее»;
- лента заметок с созданием и удалением;
- календарь загружается через `GET /habits/:id/logs?from&to`.

## Этап 9

Сделано:

- переключатель week/month/year, навигация по периодам и выбор даты;
- общий прогресс с процентом, прогресс-баром и динамикой;
- гистограмма прогресса по выбранному периоду с осью 0–100;
- stacked bar и список долей по категориям;
- топ-5 привычек по проценту выполнения;
- состояние «Недостаточно данных для графика».

## Этап 10

Сделано:

- профиль: карточка пользователя, достижения, активность и аккаунт 2×2;
- модалка достижений с пагинацией, прогрессом и статусом «Закрыто»;
- модалка редактирования имени и часового пояса;
- настройки уведомлений, тихих часов, темы и языка;
- удаление аккаунта с подтверждением словом «подтверждаю»;
- страница 404.

Удаление привычки реализовано на странице «Мои привычки» в этапе 7:
кнопка удаления открывает ConfirmDialog и вызывает `DELETE /habits/:id`.

## Этап 11

Сделано:

- webhook `POST /telegram/webhook` и `POST /api/telegram/webhook`;
- команды `/start` (сохраняет `chatId`) и `/stop` (очищает `chatId`);
- проверка `X-Telegram-Bot-Api-Secret-Token`;
- `node-cron` каждую минуту: время в TZ пользователя, только запланированные
  на сегодня привычки, глобальный флаг уведомлений и тихие часы;
- группировка всех напоминаний пользователя в одно сообщение;
- отправка только при заполненном `chatId`.

Для реальной проверки нужен публичный HTTPS-URL. После него webhook
регистрируется так (токен и секрет не коммитятся):

```text
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<host>/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
```

Чтобы `chatId` привязался, пользователь должен нажать «Привязать Telegram»
в настройках, открыть бота и отправить 16-символьный код.

## Этап 12

Сделано:

- Dockerfile для сервера и клиента, полный `docker-compose.yml`;
- lazy routes и code splitting;
- `rollup-plugin-visualizer` и команда `npm run analyze -w client`;
- Lighthouse CI для собранного клиента;
- проверка адаптива 390×844;
- production-деплой: Vercel для клиента и Render для API/PostgreSQL;
- финальные метрики и график размера main bundle.

Локальный полный запуск в Docker:

```powershell
Copy-Item server/.env.example server/.env
docker compose up --build
```

Клиент будет доступен на `http://localhost:8080`, API — на `http://localhost:3000`.
Production: `https://habitflow-rho-seven.vercel.app` и
`https://habitflow-zwld.onrender.com`.

## Запуск

Требуется Node.js 20.19+ (рекомендуется 22 LTS) и Docker Desktop для локальной
PostgreSQL.

```powershell
docker compose up -d postgres
npm install
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
npm run prisma:migrate -w server
npm run dev
```

Локальная PostgreSQL из `docker-compose.yml` доступна на порту `5433`
(внутри контейнера — стандартный `5432`), чтобы не конфликтовать с уже
установленным PostgreSQL. Данные хранятся в Docker volume
`habitflow_habitflow-postgres`.

Клиент: http://localhost:5173
API: http://localhost:3000/api/health

## Скрипты

| Команда                     | Назначение                   |
| --------------------------- | ---------------------------- |
| `npm run dev`               | клиент и сервер одновременно |
| `npm run dev:client`        | только Vite                  |
| `npm run dev:server`        | только Express               |
| `npm run build`             | сборка клиента и сервера     |
| `npm run analyze -w client` | визуализатор бандла          |
| `npm run lint`              | ESLint во всех пакетах       |
| `npm run typecheck`         | TypeScript без сборки        |
| `npm test`                  | Unit-тесты сервера           |
| `npm run format`            | Prettier                     |
| `npm run format:check`      | проверка форматирования      |

В пакете `server` также доступны `prisma:generate`, `prisma:migrate` и `prisma:studio`.

## Переменные окружения

`client/.env`:

- `VITE_API_URL` — базовый путь API, по умолчанию `/api`;
- `VITE_DEV_AUTH` — dev-вход без Telegram;
- `VITE_TELEGRAM_BOT_USERNAME` — username бота для ссылки привязки Telegram.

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

Этап 13: UX-тестирование и финальная проверка сценариев.
