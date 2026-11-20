import { Translate } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const LANGUAGES = ['ru', 'en'] as const;

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  function changeLanguage(language: string) {
    void i18n.changeLanguage(language);
    localStorage.setItem('habitflow-language', language);
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-control border border-neutral-200 bg-white px-2 py-1 dark:border-neutral-700 dark:bg-surface-container">
      <Translate size={16} className="text-neutral-500 dark:text-neutral-400" aria-hidden="true" />
      {LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          onClick={() => changeLanguage(language)}
          aria-pressed={i18n.language.startsWith(language)}
          className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
            i18n.language.startsWith(language)
              ? 'bg-primary-50 text-primary-700 dark:bg-primary-700 dark:text-primary-100'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
          }`}
        >
          {language === 'ru' ? t('settings.languageRu') : t('settings.languageEn')}
        </button>
      ))}
    </div>
  );
}
