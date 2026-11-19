import { useState } from 'react';
import { ArrowRight, Check, Database, PaintBrush, ShieldCheck, Stack } from '@phosphor-icons/react';

type ApiState = 'idle' | 'loading' | 'ok' | 'error';

const palette = [
  { name: 'primary/500', className: 'bg-primary-500' },
  { name: 'primary/100', className: 'bg-primary-100' },
  { name: 'success/500', className: 'bg-success-500' },
  { name: 'warning/500', className: 'bg-warning-500' },
  { name: 'danger/500', className: 'bg-danger-500' },
  { name: 'neutral/900', className: 'bg-neutral-900' },
  { name: 'neutral/500', className: 'bg-neutral-500' },
  { name: 'neutral/200', className: 'bg-neutral-200' },
  { name: 'neutral/50', className: 'bg-neutral-50' },
  { name: 'white', className: 'bg-white' },
];

const stack = [
  {
    label: 'Vite + React + TS',
    note: 'Клиент, строгая типизация, быстрый dev-server.',
    icon: Stack,
  },
  {
    label: 'Express API',
    note: 'REST-каркас, CORS, cookies и /api/health.',
    icon: Database,
  },
  {
    label: 'Tailwind-токены',
    note: 'Палитра приложения, Inter, радиусы и тени.',
    icon: PaintBrush,
  },
  {
    label: 'GitHub Actions',
    note: 'Lint, typecheck и build на каждый push.',
    icon: ShieldCheck,
  },
];

function App() {
  const [apiState, setApiState] = useState<ApiState>('idle');
  const [apiMessage, setApiMessage] = useState('');

  async function checkApi() {
    setApiState('loading');
    setApiMessage('');

    try {
      const response = await fetch('/api/health');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as { status?: string; service?: string };
      setApiState('ok');
      setApiMessage(`API отвечает: ${data.status ?? 'ok'} · ${data.service ?? 'habitflow-server'}`);
    } catch {
      setApiState('error');
      setApiMessage('API недоступен. Запустите npm run dev:server.');
    }
  }

  const statusClass =
    apiState === 'ok'
      ? 'text-success-700'
      : apiState === 'error'
        ? 'text-danger-600'
        : 'text-neutral-500';

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-control bg-primary-500 text-white">
              <Check size={20} weight="bold" aria-hidden="true" />
            </span>
            <div>
              <div className="text-[17px] font-bold tracking-tight">HabitFlow</div>
              <div className="text-xs text-neutral-500">Каркас проекта</div>
            </div>
          </div>
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
            Этап 0
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-600">
            Курсовой проект
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">Каркас HabitFlow готов</h1>
          <p className="mt-3 text-base leading-7 text-neutral-600">
            Vite, React, TypeScript, Tailwind, Express и Prisma подключены. Следующий этап — схема
            БД, авторизация через Telegram и профиль пользователя.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-card bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Проверка окружения</h2>
                <p className="mt-1 text-sm leading-6 text-neutral-500">
                  Клиент и API должны работать одновременно.
                </p>
              </div>
              <Database size={22} className="shrink-0 text-neutral-400" aria-hidden="true" />
            </div>

            <button
              type="button"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-control bg-primary-500 px-4 text-sm font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={checkApi}
              disabled={apiState === 'loading'}
            >
              {apiState === 'loading' ? 'Проверяем...' : 'Проверить API'}
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>

            {apiState !== 'idle' && (
              <p
                className={`mt-3 text-sm leading-6 ${statusClass}`}
                role="status"
                aria-live="polite"
              >
                {apiMessage}
              </p>
            )}
          </section>

          <section className="rounded-card bg-white p-6 shadow-card">
            <h2 className="text-lg font-semibold">Палитра</h2>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {palette.map((swatch) => (
                <div key={swatch.name}>
                  <div
                    className={`h-12 rounded-lg border border-neutral-200 ${swatch.className}`}
                    aria-hidden="true"
                  />
                  <p className="mt-1 text-[10px] leading-4 text-neutral-500">{swatch.name}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-5 text-neutral-500">
              Inter, плоские цвета, зелёный акцент и нейтральная шкала приложения.
            </p>
          </section>
        </div>

        <section className="mt-4 rounded-card bg-white p-6 shadow-card">
          <h2 className="text-lg font-semibold">Стек этапа 0</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stack.map(({ label, note, icon: Icon }) => (
              <div key={label} className="rounded-xl border border-neutral-200 p-4">
                <Icon size={20} weight="duotone" className="text-primary-600" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold">{label}</p>
                <p className="mt-1 text-xs leading-5 text-neutral-500">{note}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200 py-6 text-center text-xs text-neutral-400">
        HabitFlow · этап 0 · 2026
      </footer>
    </div>
  );
}

export default App;
