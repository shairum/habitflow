# Метрики HabitFlow

Замеры выполняются на production-сборке. Для этапа 0 использован Lighthouse mobile;
для UI-этапов FCP/LCP снимаются в production preview через headless Edge без троттлинга.
Ре-рендеры считаются в React Profiler.

| Этап                     | Дата       | Bundle JS, gzip            | FCP, с | LCP, с | Ре-рендеры | Комментарий                                                                                        |
| ------------------------ | ---------- | -------------------------- | ------ | ------ | ---------- | -------------------------------------------------------------------------------------------------- |
| 0. Каркас                | 2026-11-19 | 82,80 KB JS + 3,90 KB CSS  | 0,8    | 0,8    | —          | Production preview, Lighthouse: Performance 100, Accessibility 91, Best Practices 96, SEO 91       |
| 1. Auth/Users            | 2026-11-19 | 82,80 KB JS + 3,90 KB CSS  | 0,8    | 0,8    | —          | Клиент не менялся; `/api/auth/me` — около 2 мс локально при цели < 100 мс                          |
| 2. Habits CRUD           | 2026-11-20 | 82,80 KB JS + 3,90 KB CSS  | 0,8    | 0,8    | —          | Клиент не менялся; `GET /habits` на 50 привычках — 16,3 мс при цели < 200 мс                       |
| 3. Stats/Achievements    | 2026-11-20 | 82,80 KB JS + 3,90 KB CSS  | 0,8    | 0,8    | —          | Клиент не менялся; `GET /achievements` — 20,3 мс при цели < 300 мс; `GET /stats/overview` — 9,9 мс |
| 4. Router/Layout         | 2026-11-20 | 139,41 KB JS + 5,48 KB CSS | 0,08   | 0,08   | —          | Production preview локально; роутинг, auth, i18n и темы                                            |
| 5. Auth pages            | 2026-11-20 | 141,84 KB JS + 5,80 KB CSS | 0,08   | 0,11   | —          | Production preview; страницы auth и модалка профиля, DOMContentLoaded 51 мс                        |
| 6. Dashboard             | 2026-11-21 | 270,21 KB JS + 6,18 KB CSS | 0,10   | 0,13   | 1          | Production preview; optimistic toggle, memo строки, Recharts                                       |
| 7. Habits + modals       | —          | —                          | —      | —      | —          | —                                                                                                  |
| 8. Habit Detail          | —          | —                          | —      | —      | —          | —                                                                                                  |
| 9. Stats                 | —          | —                          | —      | —      | —          | —                                                                                                  |
| 10. Profile/Settings/404 | —          | —                          | —      | —      | —          | —                                                                                                  |
| 11. Telegram bot         | —          | —                          | —      | —      | —          | —                                                                                                  |
| 12. Deploy/CI            | —          | —                          | —      | —      | —          | —                                                                                                  |
| 13. UX test              | —          | —                          | —      | —      | —          | —                                                                                                  |
