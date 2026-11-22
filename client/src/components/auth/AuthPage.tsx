import { ArrowRight, CheckCircle, ShieldCheck, TelegramLogo } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';

import { TIMEZONES } from '../../data/timezones';
import { useAuth } from '../../hooks/useAuth';
import { devAuthEnabled } from '../../services/auth';
import { ApiError } from '../../services/api';
import { Button } from '../ui/Button';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { ThemeSwitcher } from '../ui/ThemeSwitcher';
import { Logo } from '../layout/Logo';

type AuthMode = 'register' | 'login';

type AuthPageProps = {
  mode: AuthMode;
};

type Language = 'ru' | 'en';

export function AuthPage({ mode }: AuthPageProps) {
  const { t, i18n } = useTranslation();
  const { login, register, loginDev, isLoggingIn } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === 'register';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Moscow',
  );
  const [language, setLanguage] = useState<Language>(i18n.language === 'en' ? 'en' : 'ru');
  const [error, setError] = useState<string | null>(null);

  const timezones = [...new Set([timezone, ...TIMEZONES])].sort();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isRegister && password !== confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    try {
      if (isRegister) {
        await register({
          username,
          password,
          displayName,
          timezone,
          language,
        });
      } else {
        await login({ username, password });
      }
      navigate('/', { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError) {
        const fieldError = Object.values(caught.fields ?? {})[0]?.[0];
        setError(fieldError ?? caught.message);
      } else {
        setError(t('common.errorText'));
      }
    }
  }

  async function handleDevLogin() {
    setError(null);

    try {
      await loginDev();
      navigate('/', { replace: true });
    } catch {
      setError(t('common.errorText'));
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-neutral-50 text-neutral-900 dark:bg-surface-low dark:text-neutral-100">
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

        <div className="grid min-w-0 flex-1 items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <section className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600 dark:text-primary-300">
              {isRegister ? t('auth.registerEyebrow') : t('auth.loginEyebrow')}
            </p>
            <h1 className="mt-4 max-w-xl text-5xl font-bold leading-[1.08] tracking-tight">
              {isRegister ? t('auth.registerHeroTitle') : t('auth.loginHeroTitle')}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-neutral-500 dark:text-neutral-400">
              {isRegister ? t('auth.registerSubtitle') : t('auth.loginSubtitle')}
            </p>

            <ul className="mt-8 space-y-4">
              {[t('auth.secureAccount'), t('auth.progress'), t('auth.reminders')].map((item) => (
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

          <section className="mx-auto w-full min-w-0 max-w-md">
            <div className="min-w-0 rounded-card border border-neutral-200 bg-white p-6 shadow-card sm:p-8 dark:border-neutral-800 dark:bg-surface-container">
              <div className="mb-6 flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
                  <ShieldCheck size={23} weight="duotone" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="text-xl font-bold tracking-tight">
                    {isRegister ? t('auth.registerCardTitle') : t('auth.loginCardTitle')}
                  </h1>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {isRegister ? t('auth.registerCardSubtitle') : t('auth.loginCardSubtitle')}
                  </p>
                </div>
              </div>

              <p className="mb-5 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                {isRegister ? t('auth.registerCardText') : t('auth.loginCardText')}
              </p>

              <form className="min-w-0 space-y-4" onSubmit={handleSubmit}>
                {isRegister ? (
                  <label className="block min-w-0">
                    <span className="mb-1.5 block text-sm font-semibold">
                      {t('auth.displayName')}
                    </span>
                    <input
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      maxLength={50}
                      required
                      placeholder={t('auth.displayNamePlaceholder')}
                      className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
                    />
                  </label>
                ) : null}

                <label className="block min-w-0">
                  <span className="mb-1.5 block text-sm font-semibold">{t('auth.username')}</span>
                  <input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                    autoComplete="username"
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9_]+"
                    placeholder={t('auth.usernamePlaceholder')}
                    className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
                  />
                  <span className="mt-1 block text-[11px] text-neutral-400 dark:text-neutral-500">
                    {t('auth.usernameHint')}
                  </span>
                </label>

                <label className="block min-w-0">
                  <span className="mb-1.5 block text-sm font-semibold">{t('auth.password')}</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    maxLength={72}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder={t('auth.passwordPlaceholder')}
                    className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
                  />
                  {isRegister ? (
                    <span className="mt-1 block text-[11px] text-neutral-400 dark:text-neutral-500">
                      {t('auth.passwordHint')}
                    </span>
                  ) : null}
                </label>

                {isRegister ? (
                  <>
                    <label className="block min-w-0">
                      <span className="mb-1.5 block text-sm font-semibold">
                        {t('auth.confirmPassword')}
                      </span>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        required
                        maxLength={72}
                        autoComplete="new-password"
                        className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
                      />
                    </label>

                    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                      <label className="block min-w-0">
                        <span className="mb-1.5 block text-sm font-semibold">
                          {t('auth.timezone')}
                        </span>
                        <select
                          value={timezone}
                          onChange={(event) => setTimezone(event.target.value)}
                          className="h-11 w-full min-w-0 rounded-control border border-neutral-200 bg-white px-2 text-xs outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-neutral-800"
                        >
                          {timezones.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block min-w-0">
                        <span className="mb-1.5 block text-sm font-semibold">
                          {t('auth.language')}
                        </span>
                        <select
                          value={language}
                          onChange={(event) => setLanguage(event.target.value as Language)}
                          className="h-11 w-full min-w-0 rounded-control border border-neutral-200 bg-white px-2 text-xs outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-neutral-800"
                        >
                          <option value="ru">{t('settings.languageRu')}</option>
                          <option value="en">{t('settings.languageEn')}</option>
                        </select>
                      </label>
                    </div>
                  </>
                ) : null}

                {error ? (
                  <p
                    className="rounded-control bg-danger-100 px-3 py-2 text-sm text-danger-700 dark:bg-danger-700/20 dark:text-danger-100"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}

                <Button type="submit" className="w-full" disabled={isLoggingIn}>
                  {isLoggingIn
                    ? t('common.loading')
                    : isRegister
                      ? t('auth.createAccount')
                      : t('auth.signIn')}
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Button>
              </form>

              {devAuthEnabled ? (
                <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full"
                    onClick={handleDevLogin}
                    disabled={isLoggingIn}
                  >
                    <TelegramLogo size={18} weight="fill" aria-hidden="true" />
                    {t('auth.devLogin')}
                  </Button>
                  <p className="mt-2 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                    {t('auth.devHint')}
                  </p>
                </div>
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

              {!isRegister ? (
                <p className="mt-4 text-center text-[11px] leading-4 text-neutral-400 dark:text-neutral-500">
                  {t('auth.terms')}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
