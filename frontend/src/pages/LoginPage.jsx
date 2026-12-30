import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, LogIn, Sparkles } from 'lucide-react';
import SahayPathLogo from '../components/SahayPathLogo';
import BharatCommunityBanner from '../components/BharatCommunityBanner';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function LoginPage() {
  const { login, demoLogin, loading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    try {
      await demoLogin();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Demo login failed.');
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-subtle)',
    borderColor: 'var(--border-color)',
    color: 'var(--text-primary)'
  };
  const inputClass =
    'w-full min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D96B43]/40 focus:border-[#D96B43]';

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 animate-soft-enter">
      <BharatCommunityBanner compact />

      <div
        className="sp-card max-w-md mx-auto rounded-3xl shadow-sm p-6 sm:p-8 space-y-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        <div className="flex flex-col items-center text-center space-y-2">
          <SahayPathLogo size="lg" />
          <p className="text-sm sp-muted font-medium pt-1">{t('loginSubtitle')}</p>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
          className="w-full min-h-[48px] px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#F4C95D]" />
          <span>{t('demoLoginBtn')}</span>
        </button>

        <div className="relative flex items-center">
          <div className="flex-grow border-t" style={{ borderColor: 'var(--border-color)' }} />
          <span className="shrink mx-3 text-xs font-bold sp-muted">{t('orEmail')}</span>
          <div className="flex-grow border-t" style={{ borderColor: 'var(--border-color)' }} />
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold sp-text mb-1.5">{t('emailLabel')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="citizen@example.com"
              className={inputClass}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold sp-text mb-1.5">{t('passwordLabel')}</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`${inputClass} pr-10`}
                style={inputStyle}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 sp-muted cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-4 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            <span>{t('signInBtn')}</span>
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm font-semibold sp-muted">
          {t('newUserText')}{' '}
          <Link to="/register" className="font-extrabold text-[#D96B43] hover:underline">
            {t('createAccountLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
