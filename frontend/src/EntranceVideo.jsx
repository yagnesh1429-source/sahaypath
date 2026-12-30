import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SahayPathIcon } from './components/SahayPathLogo';

/**
 * Smooth entrance splash screen featuring warm Rural & Urban Bharat motion art,
 * progress bar, and instant Skip button before fading out into the main SahayPath app.
 */
export default function EntranceVideo({ onComplete }) {
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);

  const dismiss = () => {
    setFading(true);
    setTimeout(() => {
      setDone(true);
      if (onComplete) onComplete();
    }, 550);
  };

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 2400);
    const doneTimer = setTimeout(() => {
      setDone(true);
      if (onComplete) onComplete();
    }, 2950);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (done) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F2] transition-opacity duration-500 no-print ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Animated Ken Burns Rural & Urban Bharat Backdrop */}
      <img
        src="/images/bharat-banner.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center animate-ken-burns opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F2]/60 via-[#FAF7F2]/35 to-[#FAF7F2]/90" />

      {/* Centered Welcome Brand Card */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 py-7 rounded-3xl bg-[#FAF7F2]/92 border border-[#E5D7C3] shadow-xl backdrop-blur-md max-w-md mx-4 space-y-3">
        <SahayPathIcon className="w-16 h-16 rounded-2xl shadow-md" />
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-[0.14em] text-[#1E2433] uppercase">
            SAHAY<span className="text-[#D96B43]">PATH</span>
          </h1>
          <p className="text-xs font-extrabold tracking-[0.1em] text-[#5C6475] uppercase">
            Find Every Govt Scheme &amp; Scholarship You Are Eligible For
          </p>
        </div>

        <div className="w-48 h-1.5 rounded-full bg-[#E8DFD3] overflow-hidden mt-2">
          <div className="h-full rounded-full bg-gradient-to-r from-[#D96B43] via-[#F4C95D] to-[#5B6EC7] animate-progress-fill" />
        </div>
      </div>

      {/* Skip button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-6 right-6 z-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 border border-[#E2D8CA] text-[#1E2433] text-xs font-bold shadow-md hover:border-[#D96B43] hover:text-[#D96B43] transition-colors cursor-pointer"
      >
        <span>Skip Intro</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
