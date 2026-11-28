import { Bell, Database, FloppyDisk, Palette, Trash } from '@phosphor-icons/react';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { TelegramBinding } from '../components/settings/TelegramBinding';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { api } from '../services/api';
import type { User } from '../types/auth';

type UpdateProfilePayload = {
  notificationsEnabled?: boolean;
  quietHoursStart?: string | null;
  quietHoursEnd?: string | null;
  language?: 'ru' | 'en';
};

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState(user?.notificationsEnabled ?? true);
  const [quietStart, setQuietStart] = useState(user?.quietHoursStart ?? '');
  const [quietEnd, setQuietEnd] = useState(user?.quietHoursEnd ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateProfilePayload) => api.patch<{ user: User }>('/users/me', payload),
    onSuccess: (data) => {
      updateUser(data.user);
      setMessage(t('settings.saved'));
      setError(null);
    },
    onError: () => setError(t('common.errorText')),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete<void>('/users/me', { confirm }),
    onSuccess: () => {
      window.location.assign('/register');
    },
    onError: () => setDeleteError(t('settings.deleteError')),
  });

  function handleSave() {
    setMessage(null);
    setError(null);

    if (Boolean(quietStart) !== Boolean(quietEnd)) {
      setError(t('settings.quietError'));
      return;
    }

    updateMutation.mutate({
      notificationsEnabled: notifications,
      quietHoursStart: quietStart || null,
      quietHoursEnd: quietEnd || null,
    });
  }

  function handleLanguage(language: 'ru' | 'en') {
    void i18n.changeLanguage(language);
    localStorage.setItem('habitflow-language', language);
    updateMutation.mutate({ language });
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />

      <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
            <Bell size={20} weight="duotone" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">{t('settings.notificationsTitle')}</h2>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {t('settings.notificationsSubtitle')}
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2">
                <span className="sr-only">{t('settings.notificationsDescription')}</span>
                <input
                  type="checkbox"
                  checked={notifications}
                  disabled={updateMutation.isPending}
                  aria-label={t('settings.notificationsDescription')}
                  onChange={(event) => {
                    const next = event.target.checked;
                    const previous = notifications;
                    setNotifications(next);
                    updateMutation.mutate(
                      { notificationsEnabled: next },
                      { onError: () => setNotifications(previous) },
                    );
                  }}
                  className="peer sr-only"
                />
                <span
                  className={`relative h-6 w-11 rounded-full transition ${
                    notifications ? 'bg-primary-500' : 'bg-neutral-200 dark:bg-neutral-700'
                  }`}
                >
                  <span
                    className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      notifications ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </label>
            </div>
            <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
              {t('settings.notificationsDescription')}
            </p>

            <div className="mt-4 rounded-control border border-neutral-100 p-3 dark:border-neutral-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{t('settings.quietHours')}</p>
                  <p className="mt-0.5 text-xs text-neutral-400 dark:text-neutral-500">
                    {t('settings.quietHoursHint')}
                  </p>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <label className="min-w-0">
                    <span className="mb-1 block text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                      {t('settings.quietStart')}
                    </span>
                    <input
                      type="time"
                      value={quietStart}
                      onChange={(event) => setQuietStart(event.target.value)}
                      className="h-9 w-full min-w-0 rounded-control border border-neutral-200 bg-white px-2 text-xs outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-neutral-800"
                    />
                  </label>
                  <label className="min-w-0">
                    <span className="mb-1 block text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                      {t('settings.quietEnd')}
                    </span>
                    <input
                      type="time"
                      value={quietEnd}
                      onChange={(event) => setQuietEnd(event.target.value)}
                      className="h-9 w-full min-w-0 rounded-control border border-neutral-200 bg-white px-2 text-xs outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-neutral-800"
                    />
                  </label>
                </div>
              </div>
            </div>
            <TelegramBinding />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          {message ? (
            <span className="text-xs font-semibold text-success-600">{message}</span>
          ) : null}
          {error ? (
            <span className="text-xs text-danger-600 dark:text-danger-400">{error}</span>
          ) : null}
          <Button
            type="button"
            className="h-9 px-3 text-xs"
            onClick={handleSave}
            disabled={updateMutation.isPending}
          >
            <FloppyDisk size={15} aria-hidden="true" />
            {updateMutation.isPending ? t('common.loading') : t('settings.save')}
          </Button>
        </div>
      </section>

      <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
            <Palette size={20} weight="duotone" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">{t('settings.appearance')}</h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {t('settings.appearanceDescription')}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-control border border-neutral-100 p-3 dark:border-neutral-800">
                <p className="text-sm font-medium">{t('settings.theme')}</p>
                <p className="mt-0.5 text-xs text-neutral-400 dark:text-neutral-500">
                  {t('settings.themeDescription')}
                </p>
                <select
                  value={theme}
                  onChange={(event) => setTheme(event.target.value as 'light' | 'dark' | 'system')}
                  className="mt-3 h-9 w-full rounded-control border border-neutral-200 bg-white px-2 text-xs outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-neutral-800"
                >
                  <option value="light">{t('settings.themeLight')}</option>
                  <option value="dark">{t('settings.themeDark')}</option>
                  <option value="system">{t('settings.themeSystem')}</option>
                </select>
              </div>
              <div className="rounded-control border border-neutral-100 p-3 dark:border-neutral-800">
                <p className="text-sm font-medium">{t('settings.language')}</p>
                <p className="mt-0.5 text-xs text-neutral-400 dark:text-neutral-500">
                  {t('settings.languageDescription')}
                </p>
                <select
                  value={user?.language === 'en' ? 'en' : 'ru'}
                  onChange={(event) => handleLanguage(event.target.value as 'ru' | 'en')}
                  className="mt-3 h-9 w-40 max-w-full rounded-control border border-neutral-200 bg-white px-2 text-xs outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-neutral-800"
                >
                  <option value="ru">{t('settings.languageRu')}</option>
                  <option value="en">{t('settings.languageEn')}</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-card border border-danger-200 bg-white p-5 shadow-card dark:border-danger-700/40 dark:bg-surface-container">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-control bg-danger-100 text-danger-600 dark:bg-danger-700/20 dark:text-danger-100">
            <Database size={20} weight="duotone" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">{t('settings.data')}</h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {t('settings.dataSubtitle')}
            </p>
            <div className="mt-4 rounded-control border border-danger-100 bg-danger-50/50 p-3 dark:border-danger-700/30 dark:bg-danger-700/10">
              <p className="text-sm font-semibold text-danger-700 dark:text-danger-100">
                {t('settings.deleteAccount')}
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {t('settings.deleteAccountText')}
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  placeholder={t('settings.deleteConfirm')}
                  className="h-9 min-w-0 flex-1 rounded-control border border-danger-200 bg-white px-3 text-xs outline-none focus:border-danger-500 dark:border-danger-700/50 dark:bg-neutral-800"
                />
                <Button
                  variant="danger"
                  className="h-9 px-3 text-xs"
                  disabled={confirm.trim() !== 'подтверждаю' || deleteMutation.isPending}
                  onClick={() => {
                    setDeleteError(null);
                    deleteMutation.mutate();
                  }}
                >
                  <Trash size={15} aria-hidden="true" />
                  {deleteMutation.isPending ? t('common.loading') : t('settings.deleteButton')}
                </Button>
              </div>
              {deleteError ? (
                <p className="mt-2 text-xs text-danger-600 dark:text-danger-400">{deleteError}</p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
