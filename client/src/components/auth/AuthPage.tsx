import { ArrowRight, CheckCircle, ShieldCheck, TelegramLogo } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { devAuthEnabled } from '../../services/auth';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';
import { buttonClass } from '../ui/buttonStyles';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { ThemeSwitcher } from '../ui/ThemeSwitcher';
import { Logo } from '../layout/Logo';

type AuthMode = 'register' | 'login';

type AuthPageProps = {
  mode: AuthMode;
};

type LocationState = {
  from?: string;
};

export function AuthPage({ mode }: AuthPageProps) {
  const { t } = useTranslation();
  const { login, isLoggingIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const isRegister = mode === 'register';
  const from = (location.state as LocationState | null)?.from ?? '/';

  async function handleDevLogin() {
    setError(null);

    try {
      await login();
      navigate(from, { replace: true });
    } catch {
      setError(t('common.errorText'));
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-surface-low dark:text-neutral-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-5 md:px-8">
        <header className="flex items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <ThemeSwitcher />
            </div>
            <LanguageSwitcher />
          </div>
        </header>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <section className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600 dark:text-primary-300">
              {t('common.appName')}
            </p>
            <h1 className="mt-4 max-w-xl text-5xl font-bold leading-[1.08] tracking-tight">
              {isRegister ? t('auth.registerTitle') : t('auth.loginTitle')}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-neutral-500 dark:text-neutral-400">
              {isRegister ? t('auth.registerSubtitle') : t('auth.loginSubtitle')}
            </p>

            <ul className="mt-8 space-y-4">
              {[t('auth.noPassword'), t('auth.progress'), t('auth.telegramSoon')].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-neutral-600 dark:text-neutral-300"
                >
                  <CheckCircle
                    size={20}
                    weight="fill"
                    className="mt-0.5 shrink-0 text-success-500"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="mx-auto w-full max-w-md">
            <div className="rounded-card border border-neutral-200 bg-white p-6 shadow-card sm:p-8 dark:border-neutral-800 dark:bg-surface-container">
              <div className="mb-6 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
                  <ShieldCheck size={23} weight="duotone" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    {isRegister ? t('auth.registerTitle') : t('auth.loginTitle')}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {isRegister ? t('auth.registerSubtitle') : t('auth.loginSubtitle')}
                  </p>
                </div>
              </div>

              {devAuthEnabled ? (
                <>
                  <Button className="w-full" onClick={handleDevLogin} disabled={isLoggingIn}>
                    <TelegramLogo size={18} weight="fill" aria-hidden="true" />
                    {isLoggingIn ? t('common.loading') : t('auth.devLogin')}
                    <ArrowRight size={16} weight="bold" aria-hidden="true" />
                  </Button>
                  <p className="mt-3 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                    {t('auth.devHint')}
                  </p>
                </>
              ) : (
                <div className="rounded-control border border-dashed border-neutral-300 p-4 text-sm leading-6 text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
                  {t('auth.devDisabled')} {t('auth.telegramSoon')}
                </div>
              )}

              {error ? (
                <p
                  className="mt-3 rounded-control bg-danger-100 px-3 py-2 text-sm text-danger-700 dark:bg-danger-700/20 dark:text-danger-100"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}

              <div className="mt-6 border-t border-neutral-200 pt-5 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                {isRegister ? t('auth.alreadyAccount') : t('auth.noAccount')}{' '}
                <Link
                  to={isRegister ? '/login' : '/register'}
                  className="font-semibold text-primary-600 hover:underline dark:text-primary-300"
                >
                  {isRegister ? t('auth.signIn') : t('auth.signUp')}
                </Link>
              </div>

              <Link to="/404" className={buttonClass('ghost', 'mt-4 w-full text-xs')}>
                {t('notFound.code')} / {t('common.back')}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
