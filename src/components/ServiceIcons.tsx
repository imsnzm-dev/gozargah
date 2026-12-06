import type { ServiceId } from '../types.ts';

export function ServiceMark({ id, className = 'w-6 h-6' }: { id: ServiceId; className?: string }) {
  switch (id) {
    case 'ai_studio':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="1.75" />
          <path
            d="M12 7.25L13.45 10.55L16.75 12L13.45 13.45L12 16.75L10.55 13.45L7.25 12L10.55 10.55L12 7.25Z"
            className="fill-blue-600 dark:fill-blue-400"
          />
        </svg>
      );

    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3C12.35 7.75 16.25 11.65 21 12C16.25 12.35 12.35 16.25 12 21C11.65 16.25 7.75 12.35 3 12C7.75 11.65 11.65 7.75 12 3Z"
            className="fill-indigo-600 dark:fill-indigo-400"
          />
        </svg>
      );

    case 'google_cloud':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.5 18.5H16.8C19.12 18.5 21 16.65 21 14.35C21 12.22 19.38 10.46 17.3 10.22C16.62 7.5 14.17 5.5 11.25 5.5C7.8 5.5 5 8.3 5 11.75C5 11.96 5.01 12.16 5.03 12.36C3.83 12.89 3 14.09 3 15.5C3 17.16 4.34 18.5 6 18.5H7.5Z"
            className="stroke-sky-600 dark:stroke-sky-400"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'chatgpt':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.25" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.75" />
          <path
            d="M12 7.5V16.5M8.1 9.75L15.9 14.25M15.9 9.75L8.1 14.25"
            className="stroke-emerald-600 dark:stroke-emerald-400"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
