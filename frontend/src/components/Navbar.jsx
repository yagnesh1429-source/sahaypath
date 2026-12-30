import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  FileCheck2,
  LogIn,
  LogOut,
  Menu,
  Mic,
  Moon,
  Search,
  Sun,
  User,
  X
} from 'lucide-react';
import SahayPathLogo from './SahayPathLogo';
import { useAuth } from '../context/AuthContext';
import { useAgentAction } from '../context/AgentActionContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिंदी' }
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { openVoiceAssistant } = useAgentAction();
  const { isDark, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
      isActive ? 'bg-[#5B6EC7] text-white shadow-sm' : 'sp-muted hover:opacity-80'
    }`;

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-md border-b sp-navbar no-print"
      style={{
        backgroundColor: 'var(--bg-navbar)',
        borderColor: 'var(--border-color)',
        color: 'var(--text-primary)'
      }}
    >
      <div className="max-w-[1320px] mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16 whitespace-nowrap">
          <Link to="/" className="shrink-0" onClick={() => setMobileMenuOpen(false)}>
            <SahayPathLogo showSubtitle={false} size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-1 shrink-0">
            <NavLink to="/" end className={navLinkClass}>
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>{t('navDiscover')}</span>
            </NavLink>
            <NavLink to="/saved" className={navLinkClass}>
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              <span>{t('navSaved')}</span>
            </NavLink>
            <NavLink to="/documents" className={navLinkClass}>
              <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t('navVault')}</span>
            </NavLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openVoiceAssistant}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-9 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white text-xs font-bold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={t('talkToAi')}
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">{t('talkToAiShort')}</span>
            </button>

            <div
              className="sp-subtle inline-flex items-center p-0.5 rounded-full shrink-0"
              role="group"
              aria-label="Language Switcher"
            >
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-2 py-1 rounded-full text-[11px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                    lang === item.code
                      ? 'bg-[#D96B43] text-white shadow-sm'
                      : 'sp-muted hover:opacity-80'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-1.5 shrink-0">
              {isAuthenticated ? (
                <>
                  <div className="sp-subtle hidden lg:inline-flex items-center gap-1.5 px-3 h-9 rounded-full text-xs font-bold">
                    <User className="w-3.5 h-3.5 text-[#D96B43] shrink-0" />
                    <span className="max-w-[100px] truncate">{user.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="sp-subtle inline-flex items-center justify-center w-9 h-9 rounded-full hover:border-[#D96B43] transition-colors cursor-pointer"
                    title={t('logout')}
                    aria-label={t('logout')}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#1E2433] text-white text-xs font-bold hover:opacity-90 whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t('login')}</span>
                </Link>
              )}
            </div>

            {/* Guaranteed-clickable top-right Sun / Moon Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t('lightMode') : t('darkMode')}
              title={isDark ? t('lightMode') : t('darkMode')}
              className="relative z-50 cursor-pointer inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-full sp-subtle text-xs font-bold shadow-sm transition-all shrink-0 whitespace-nowrap hover:border-[#D96B43]"
              style={{
                backgroundColor: isDark ? '#1E293B' : '#FAF7F2',
                borderColor: isDark ? '#334155' : '#E2D8CA',
                color: isDark ? '#FCD34D' : '#1E2433'
              }}
            >
              {isDark ? (
                <>
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 shrink-0 text-[#D96B43]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="md:hidden sp-subtle inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className="md:hidden border-t px-4 py-4 space-y-2 shadow-lg"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)'
          }}
        >
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <Search className="w-4 h-4" />
              <span>{t('navDiscover')}</span>
            </NavLink>
            <NavLink to="/saved" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <Bookmark className="w-4 h-4" />
              <span>{t('navSaved')}</span>
            </NavLink>
            <NavLink to="/documents" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <FileCheck2 className="w-4 h-4" />
              <span>{t('navVault')}</span>
            </NavLink>
          </div>

          <div
            className="pt-2 border-t flex items-center justify-between gap-2"
            style={{ borderColor: 'var(--border-color)' }}
          >
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-1.5 text-xs font-bold truncate">
                  <User className="w-4 h-4 text-[#D96B43] shrink-0" />
                  <span className="truncate">{user.name}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="sp-subtle inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#D96B43] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('logout')}</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1E2433] text-white text-sm font-bold"
              >
                <LogIn className="w-4 h-4" />
                <span>{t('login')}</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
