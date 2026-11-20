import { Bell, Palette, SignOut, Translate } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Button } from '../components/ui/Button';
import { LanguageSwitcher } from '../components/ui/LanguageSwitcher';
import { PageHeader } from '../components/ui/PageHeader';
import { ThemeSwitcher } from '../components/ui/ThemeSwitcher';
import { useAuth } from '../hooks/useAuth';

export default function SettingsPage() {
  const { t } = useTranslation();
  const { logout, isLoggingOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-card border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-surface-container">
          <div className="flex items-center gap-3">
            <Palette size={21} className="text-primary-500" aria-hidden="true" />
            <h2 className="text-base font-semibold">{t('settings.appearance')}</h2>
          </div>
          <div className="mt-5 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
                {t('settings.theme')}
              </span>
              <ThemeSwitcher />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-300">
                <Translate size={16} aria-hidden="true" />
                {t('settings.language')}
              </span>
              <LanguageSwitcher />
            </div>
          </div>
        </section>

        <section className="rounded-card border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-surface-container">
          <div className="flex items-center gap-3">
            <Bell size={21} className="text-primary-500" aria-hidden="true" />
            <h2 className="text-base font-semibold">{t('settings.account')}</h2>
          </div>
          <p className="mt-4 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {t('settings.notifications')}
          </p>
          <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            <p className="text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              {t('settings.accountText')}
            </p>
            <Button
              variant="danger"
              className="mt-3"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <SignOut size={16} aria-hidden="true" />
              {isLoggingOut ? t('common.loading') : t('common.logout')}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
