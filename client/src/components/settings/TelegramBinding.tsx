import { CheckCircle, Copy, TelegramLogo } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '../../hooks/useAuth';
import { api, ApiError } from '../../services/api';
import { Button } from '../ui/Button';

type LinkCode = {
  code: string;
  botUrl: string;
  expiresAt: string;
};

export function TelegramBinding() {
  const { t } = useTranslation();
  const { user, refreshUser } = useAuth();
  const [link, setLink] = useState<LinkCode | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createLink() {
    setError(null);
    setIsLoading(true);

    try {
      const result = await api.post<LinkCode>('/users/me/telegram-link');
      setLink(result);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('telegram.error'));
    } finally {
      setIsLoading(false);
    }
  }

  async function checkLink() {
    setIsChecking(true);
    await refreshUser();
    setIsChecking(false);
  }

  async function copyCode() {
    if (!link) {
      return;
    }
    await navigator.clipboard.writeText(link.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  if (user?.telegramLinked) {
    return (
      <div className="mt-4 flex items-start gap-3 rounded-control border border-success-100 bg-success-50/50 p-3 dark:border-success-700/30 dark:bg-success-700/10">
        <CheckCircle size={20} className="mt-0.5 shrink-0 text-success-600" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">{t('telegram.title')}</p>
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
            {t('telegram.linked')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-control border border-neutral-100 p-3 dark:border-neutral-800">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#229ED9]/10 text-[#229ED9]">
          <TelegramLogo size={20} weight="fill" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t('telegram.title')}</p>
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
            {t('telegram.notLinked')}
          </p>

          {!link ? (
            <Button className="mt-3 h-9 px-3 text-xs" onClick={createLink} disabled={isLoading}>
              <TelegramLogo size={15} weight="fill" aria-hidden="true" />
              {isLoading ? t('common.loading') : t('telegram.link')}
            </Button>
          ) : (
            <div className="mt-3 space-y-2">
              <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                {t('telegram.codeTitle')}
              </p>
              <div className="flex items-center gap-2">
                <code className="rounded-control border border-neutral-200 bg-neutral-50 px-3 py-2 font-mono text-sm font-bold tracking-[0.18em] dark:border-neutral-700 dark:bg-neutral-800">
                  {link.code}
                </code>
                <button
                  type="button"
                  onClick={() => void copyCode()}
                  className="grid h-9 w-9 place-items-center rounded-control text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  aria-label={t('telegram.codeTitle')}
                >
                  {copied ? (
                    <CheckCircle size={17} className="text-success-600" />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>
              </div>
              <p className="text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                {t('telegram.codeHint')}
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={link.botUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-control bg-[#229ED9] px-3 text-xs font-semibold text-white hover:bg-[#1b8dc4]"
                >
                  <TelegramLogo size={15} weight="fill" aria-hidden="true" />
                  {t('telegram.openBot')}
                </a>
                <Button
                  variant="secondary"
                  className="h-9 px-3 text-xs"
                  onClick={() => void checkLink()}
                  disabled={isChecking}
                >
                  {isChecking ? t('common.loading') : t('telegram.check')}
                </Button>
              </div>
            </div>
          )}
          {error ? (
            <p className="mt-2 text-xs text-danger-600 dark:text-danger-400" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
