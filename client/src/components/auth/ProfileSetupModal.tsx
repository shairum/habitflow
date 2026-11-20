import { TelegramLogo, X } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { TIMEZONES } from '../../data/timezones';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import type { User } from '../../types/auth';
import { Button } from '../ui/Button';

type Language = 'ru' | 'en';

export function ProfileSetupModal() {
  const { t, i18n } = useTranslation();
  const { user, isNewUser, updateUser, completeProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [timezone, setTimezone] = useState(user?.timezone ?? 'Europe/Moscow');
  const [language, setLanguage] = useState<Language>(user?.language === 'en' ? 'en' : 'ru');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const timezones = useMemo(() => [...new Set([timezone, ...TIMEZONES])].sort(), [timezone]);

  if (!isNewUser || !user) {
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = displayName.trim();

    if (name.length < 1 || name.length > 50) {
      setError(t('profileSetup.nameError'));
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      const result = await api.patch<{ user: User }>('/users/me', {
        displayName: name,
        timezone,
        language,
      });
      updateUser(result.user);
      void i18n.changeLanguage(language);
      localStorage.setItem('habitflow-language', language);
      completeProfile();
      navigate('/', { replace: true });
    } catch {
      setError(t('profileSetup.error'));
    } finally {
      setIsSaving(false);
    }
  }

  function handleSkip() {
    completeProfile();
    navigate('/', { replace: true });
  }

  async function handleChangeAccount() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-setup-title"
        className="w-full max-w-lg rounded-t-card border border-neutral-200 bg-white p-6 shadow-pop sm:rounded-card dark:border-neutral-700 dark:bg-surface-container"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="profile-setup-title" className="text-xl font-bold tracking-tight">
              {t('profileSetup.title')}
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              {t('profileSetup.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-control text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            aria-label={t('common.close')}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">
              {t('profileSetup.displayName')}
            </span>
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              maxLength={50}
              autoFocus
              placeholder={t('profileSetup.displayNamePlaceholder')}
              className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
            />
          </label>

          <div className="rounded-control border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#229ED9]/10 text-[#229ED9]">
                <TelegramLogo size={22} weight="fill" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t('profileSetup.telegram')}</p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {user.username ? `@${user.username}` : user.displayName}
                </p>
              </div>
              <button
                type="button"
                onClick={handleChangeAccount}
                className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
              >
                {t('profileSetup.changeAccount')}
              </button>
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">{t('profileSetup.timezone')}</span>
            <select
              value={timezone}
              onChange={(event) => setTimezone(event.target.value)}
              className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
            >
              {timezones.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">{t('profileSetup.language')}</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
              className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
            >
              <option value="ru">{t('settings.languageRu')}</option>
              <option value="en">{t('settings.languageEn')}</option>
            </select>
          </label>

          {error ? (
            <p
              className="rounded-control bg-danger-100 px-3 py-2 text-sm text-danger-700 dark:bg-danger-700/20 dark:text-danger-100"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
            <Button type="button" variant="secondary" onClick={handleSkip}>
              {t('profileSetup.cancel')}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? t('common.loading') : t('profileSetup.create')}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
