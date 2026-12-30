import React from 'react';

export default function BharatCommunityBanner({ compact = false }) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#E5D7C3] shadow-sm ${
        compact ? 'h-44 sm:h-48' : 'h-56 sm:h-64'
      }`}
    >
      <img
        src="/images/bharat-banner.png"
        alt="Diverse Rural and Urban Bharat community illustration"
        className="w-full h-full object-cover object-center"
      />

      {/* Crisp centered cream card overlay at the bottom */}
      <div className="absolute inset-x-3 bottom-3 sm:bottom-4 flex justify-center">
        <div
          className="bg-[#FAF7F2]/95 border border-[#E2D8CA] px-5 sm:px-8 py-2.5 sm:py-3 rounded-xl shadow-md text-center backdrop-blur-sm max-w-[95%]"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            opacity: 0.95
          }}
        >
          <h2
            className={`${
              compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
            } font-extrabold tracking-[0.14em] uppercase leading-tight`}
            style={{ color: 'var(--text-primary)' }}
          >
            SAHAY<span className="text-[#D96B43]">PATH</span>
          </h2>
          <p
            className="text-[10px] sm:text-xs font-extrabold tracking-[0.1em] uppercase mt-0.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            FIND EVERY GOVT SCHEME &amp; SCHOLARSHIP YOU ARE ELIGIBLE FOR
          </p>
        </div>
      </div>
    </div>
  );
}
