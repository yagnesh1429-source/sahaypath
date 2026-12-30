import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export function SahayPathIcon({ className = 'w-9 h-9 sm:w-10 sm:h-10' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="SahayPath Logo"
    >
      <rect width="64" height="64" rx="14" fill="#0F172A" />
      <rect
        x="13"
        y="13"
        width="28"
        height="36"
        rx="5"
        fill="#1E293B"
        stroke="#38BDF8"
        strokeWidth="2.2"
      />
      <line x1="19" y1="22" x2="34" y2="22" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="19" y1="29" x2="31" y2="29" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
      <line x1="19" y1="36" x2="27" y2="36" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
      <circle
        cx="39"
        cy="39"
        r="9.5"
        fill="#0F172A"
        fillOpacity="0.7"
        stroke="#EA580C"
        strokeWidth="3.2"
      />
      <line x1="46" y1="46" x2="53" y2="53" stroke="#EA580C" strokeWidth="3.8" strokeLinecap="round" />
      <path
        d="M49 11L50.8 15.6L55.4 17.4L50.8 19.2L49 23.8L47.2 19.2L42.6 17.4L47.2 15.6L49 11Z"
        fill="#10B981"
      />
    </svg>
  );
}

export default function SahayPathLogo({ showSubtitle = true, size = 'md', forceDarkText = false }) {
  const { t } = useLanguage();
  const iconSize = size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10';
  const titleSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg sm:text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <SahayPathIcon className={`${iconSize} shrink-0 shadow-sm rounded-[12px]`} />
      <div className="leading-tight min-w-0">
        <div
          className={`${titleSize} font-extrabold tracking-tight`}
          style={{ color: forceDarkText ? '#1E2433' : 'var(--text-primary)' }}
        >
          Sahay<span className="text-[#D96B43]">Path</span>
        </div>
        {showSubtitle && (
          <p
            className="hidden sm:block text-[10px] font-semibold truncate max-w-[230px]"
            style={{ color: forceDarkText ? '#5C6475' : 'var(--text-secondary)' }}
          >
            {t('brandSubtitle')}
          </p>
        )}
      </div>
    </div>
  );
}
