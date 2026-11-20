import { useEffect, useId, useRef } from 'react';

import { telegramBotUsername } from '../../services/auth';
import type { TelegramAuthPayload } from '../../types/auth';

type TelegramLoginButtonProps = {
  onAuth: (payload: TelegramAuthPayload) => void | Promise<void>;
  disabled?: boolean;
};

export function TelegramLoginButton({ onAuth, disabled }: TelegramLoginButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reactId = useId();
  const callbackName = `habitflowTelegramAuth${reactId.replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    if (!telegramBotUsername || !containerRef.current) {
      return undefined;
    }

    const globalWindow = window as unknown as Record<string, unknown>;
    globalWindow[callbackName] = (payload: TelegramAuthPayload) => {
      void onAuth(payload);
    };

    const container = containerRef.current;
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', telegramBotUsername);
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-radius', '10');
    script.setAttribute('data-userpic', 'false');
    script.setAttribute('data-request-access', 'write');
    script.setAttribute('data-onauth', `${callbackName}(user)`);
    container.replaceChildren(script);

    return () => {
      delete globalWindow[callbackName];
      container.replaceChildren();
    };
  }, [callbackName, onAuth]);

  if (!telegramBotUsername) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`min-h-12 ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      aria-label="Telegram Login"
    />
  );
}
