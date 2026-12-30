import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import SahayPathLogo from '../components/SahayPathLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    state: 'Andhra Pradesh',
    role: 'Student',
    income_bracket: 'Below ₹2.5 Lakhs'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    }
  };

  const labelClass = 'block text-xs font-bold sp-text mb-1.5';
  const inputStyle = {
    backgroundColor: 'var(--bg-subtle)',
    borderColor: 'var(--border-color)',
    color: 'var(--text-primary)'
  };
  const inputClass =
    'w-full min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D96B43]/40 focus:border-[#D96B43]';

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center px-3 sm:px-4 py-8 animate-soft-enter">
      <div
        className="sp-card w-full max-w-md rounded-3xl shadow-sm p-6 sm:p-8 space-y-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        <div className="flex flex-col items-center text-center space-y-2">
          <SahayPathLogo size="lg" />
          <p className="text-sm sp-muted font-medium pt-1">{t('registerSubtitle')}</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>{t('fullNameLabel')}</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Anitha Reddy"
              className={inputClass}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label className={labelClass}>{t('emailLabel')}</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="anitha@example.com"
              className={inputClass}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label className={labelClass}>{t('passwordLabel')}</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className={`${inputClass} pr-10`}
                style={inputStyle}
                required
                minLength={6}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>{t('labelState')}</label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className={inputClass}
                style={inputStyle}
              >
                <option>Andhra Pradesh</option>
                <option>Telangana</option>
                <option>Tamil Nadu</option>
                <option>Karnataka</option>
                <option>Maharashtra</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>{t('labelRole')}</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={inputClass}
                style={inputStyle}
              >
                <option>Student</option>
                <option>Farmer</option>
                <option>Women Entrepreneur</option>
                <option>Senior Citizen</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-4 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            <span>{t('createAccountBtn')}</span>
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm font-semibold sp-muted">
          {t('alreadyRegistered')}{' '}
          <Link to="/login" className="font-extrabold text-[#5B6EC7] hover:underline">
            {t('signInBtn')}
          </Link>
        </p>
      </div>
    </div>
  );
}
