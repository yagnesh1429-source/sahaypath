import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  FileCheck,
  Info,
  Loader2,
  MapPin,
  Scale,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
  Wand2
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useAgentAction } from '../context/AgentActionContext';
import { useLanguage } from '../context/LanguageContext';
import BharatCommunityBanner from '../components/BharatCommunityBanner';
import DecodeRejectionModal from '../components/DecodeRejectionModal';
import CompareSchemesModal from '../components/CompareSchemesModal';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Karnataka',
  'Maharashtra',
  'Kerala',
  'Uttar Pradesh',
  'Bihar',
  'Rajasthan',
  'Gujarat',
  'Madhya Pradesh',
  'West Bengal',
  'Odisha',
  'Punjab',
  'Haryana',
  'Delhi',
  'Assam',
  'Jharkhand',
  'Chhattisgarh'
];

const ROLES = [
  'Student',
  'Farmer',
  'Women Entrepreneur',
  'Job Seeker / Youth',
  'Senior Citizen',
  'MSME / Artisan',
  'Differently Abled'
];

const EDUCATION_LEVELS = [
  'Undergraduate (B.Tech / Degree)',
  'Postgraduate / PhD',
  '12th / Intermediate',
  '10th / SSC',
  'Diploma / ITI',
  'Not Applicable'
];

const INCOME_BRACKETS = [
  'Below ₹1 Lakh',
  'Below ₹2.5 Lakhs',
  '₹2.5 Lakhs – ₹5 Lakhs',
  '₹5 Lakhs – ₹8 Lakhs',
  'Above ₹8 Lakhs'
];

const CATEGORIES = [
  'All / General',
  'SC',
  'ST',
  'OBC / BC',
  'EBC / EWS',
  'Minority'
];

const FAMILY_PRESETS = [
  {
    id: 'myself',
    label: 'Myself',
    overrides: {
      role: 'Student',
      education: 'Undergraduate (B.Tech / Degree)',
      goal: 'Scholarship and tuition fee support'
    }
  },
  {
    id: 'father',
    label: '+ Father (Farmer/Worker)',
    overrides: {
      role: 'Farmer',
      education: 'Not Applicable',
      goal: 'Crop subsidy, solar water pump, and farmer income support'
    }
  },
  {
    id: 'mother',
    label: '+ Mother (Women Welfare)',
    overrides: {
      role: 'Women Entrepreneur',
      education: 'Not Applicable',
      goal: 'Women welfare grant, SHG or micro-business loan'
    }
  },
  {
    id: 'elder',
    label: '+ Elder (Senior Citizen)',
    overrides: {
      role: 'Senior Citizen',
      education: 'Not Applicable',
      goal: 'Monthly old age pension and cashless senior health cover'
    }
  }
];

function isVerifiedGovDomain(url = '') {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return hostname.endsWith('.gov.in') || hostname.endsWith('.nic.in');
  } catch {
    return url.toLowerCase().includes('.gov.in') || url.toLowerCase().includes('.nic.in');
  }
}

function isOpenYearRound(deadline = '') {
  const lower = String(deadline).toLowerCase();
  return (
    lower.includes('ongoing') ||
    lower.includes('year-round') ||
    lower.includes('year round') ||
    lower.includes('rolling') ||
    lower.includes('open')
  );
}

function parseMatchNumber(matchScore = '') {
  const match = String(matchScore).match(/(\d+)/);
  return match ? Number(match[1]) : 90;
}

function buildWhatsAppLink(scheme) {
  const docs = (scheme.requiredDocuments || []).map((d) => `• ${d}`).join('\n');
  const message = [
    `*${scheme.name}* (${scheme.level})`,
    `Benefit: ${scheme.benefitAmount}`,
    '',
    `Required Documents:`,
    docs,
    '',
    `Official Portal: ${scheme.officialUrl}`
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export default function DiscoverPage() {
  const { isAuthenticated } = useAuth();
  const { filters, setFilters, pendingVoiceSearch, setPendingVoiceSearch } = useAgentAction();
  const { lang, langName, ttsCode, t } = useLanguage();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState('');

  const [displayData, setDisplayData] = useState(null);
  const [levelFilter, setLevelFilter] = useState('All');
  const [sortBy, setSortBy] = useState('match');

  const [checkedDocs, setCheckedDocs] = useState({});
  const [savedNames, setSavedNames] = useState(new Set());
  const [savingId, setSavingId] = useState(null);
  const [expandedSteps, setExpandedSteps] = useState({});

  const [activeFamilyId, setActiveFamilyId] = useState('myself');
  const [familyChecks, setFamilyChecks] = useState({});

  const [compareIds, setCompareIds] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isRejectionOpen, setIsRejectionOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', isError: false });

  const translationsCacheRef = useRef({});
  const cardAudioRef = useRef(null);

  const RESEARCH_STEPS = [t('step1'), t('step2'), t('step3')];

  useEffect(() => {
    if (!loading) return;
    setActiveStep(0);
    const t1 = setTimeout(() => setActiveStep(1), 850);
    const t2 = setTimeout(() => setActiveStep(2), 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedNames(new Set());
      return;
    }
    apiClient
      .get('/api/schemes/saved')
      .then((res) => {
        const names = new Set((res.data.schemes || []).map((s) => s.scheme_name));
        setSavedNames(names);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast({ message: '', isError: false }), 3800);
  };

  const translateAndApply = async (basePayload, targetLangCode) => {
    if (!basePayload?.schemes?.length) return;
    if (targetLangCode === 'en') {
      setDisplayData(basePayload);
      return;
    }

    if (translationsCacheRef.current[targetLangCode]) {
      setDisplayData(translationsCacheRef.current[targetLangCode]);
      return;
    }

    setTranslating(true);
    try {
      const transRes = await apiClient.post('/api/schemes/translate', {
        researchSummary: basePayload.researchSummary,
        schemes: basePayload.schemes,
        targetLanguage: targetLangCode
      });
      const translatedPayload = {
        aiSource: basePayload.aiSource,
        researchSummary: transRes.data.researchSummary,
        schemes: transRes.data.schemes || basePayload.schemes
      };
      translationsCacheRef.current[targetLangCode] = translatedPayload;
      setDisplayData(translatedPayload);
    } catch (err) {
      showToast(err.response?.data?.error || 'Translation failed.', true);
      setDisplayData(basePayload);
    } finally {
      setTranslating(false);
    }
  };

  const runDiscovery = async (customFilters, targetLangCode = lang, memberMeta = null) => {
    const queryFilters = customFilters || filters;
    setLoading(true);
    setError('');
    setCompareIds([]);
    translationsCacheRef.current = {};

    try {
      const res = await apiClient.post('/api/schemes/discover', queryFilters);
      const basePayload = {
        aiSource: res.data.aiSource || 'gemini-live',
        researchSummary: res.data.researchSummary,
        schemes: res.data.schemes || []
      };
      translationsCacheRef.current.en = basePayload;

      const trackId = memberMeta?.id || activeFamilyId;
      const trackLabel =
        memberMeta?.label ||
        FAMILY_PRESETS.find((p) => p.id === trackId)?.label ||
        'Myself';
      setFamilyChecks((prev) => ({
        ...prev,
        [trackId]: {
          label: trackLabel.replace(/^\+\s*/, ''),
          count: basePayload.schemes.length
        }
      }));

      if (targetLangCode !== 'en' && basePayload.schemes.length > 0) {
        setDisplayData(basePayload);
        await translateAndApply(basePayload, targetLangCode);
      } else {
        setDisplayData(basePayload);
      }
    } catch (err) {
      const realError = err.response?.data?.error || err.message || 'Could not load schemes.';
      setError(realError);
      showToast(realError, true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!pendingVoiceSearch) return;
    const { filters: voiceFilters, targetLang } = pendingVoiceSearch;
    setPendingVoiceSearch(null);
    runDiscovery(voiceFilters, targetLang || lang);
  }, [pendingVoiceSearch]);

  useEffect(() => {
    const baseEn = translationsCacheRef.current.en;
    if (!baseEn || loading) return;
    translateAndApply(baseEn, lang);
  }, [lang]);

  const handleFamilySelect = (preset) => {
    setActiveFamilyId(preset.id);
    const nextFilters = { ...filters, ...preset.overrides };
    setFilters(nextFilters);
    runDiscovery(nextFilters, lang, preset);
  };

  const handleFillDemo = () => {
    setActiveFamilyId('myself');
    setFilters({
      state: 'Andhra Pradesh',
      role: 'Student',
      education: 'Undergraduate (B.Tech / Degree)',
      income: 'Below ₹2.5 Lakhs',
      category: 'OBC / BC',
      goal: 'B.Tech tuition fee reimbursement and hostel allowance'
    });
    showToast(t('toastDemoFilled'));
  };

  const toggleDocCheck = (schemeId, docIdx) => {
    const key = `${schemeId}-${docIdx}`;
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSteps = (schemeId) => {
    setExpandedSteps((prev) => ({ ...prev, [schemeId]: !prev[schemeId] }));
  };

  const handleSpeakScheme = async (scheme) => {
    const cleanText = `${scheme.name}. ${scheme.level}. ${scheme.benefitAmount}. ${scheme.whyYouQualify}`
      .replace(/[*#_`~>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    try {
      if (cardAudioRef.current) cardAudioRef.current.pause();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices();
        const prefix = ttsCode.split('-')[0];
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase() === ttsCode.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(prefix));

        if (matchingVoice && prefix === 'en') {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.voice = matchingVoice;
          utterance.lang = matchingVoice.lang;
          utterance.rate = 0.95;
          window.speechSynthesis.speak(utterance);
          return;
        }
      }

      const res = await apiClient.post('/api/assistant/speak', {
        text: cleanText,
        lang: ttsCode
      });
      if (res.data?.audioBase64) {
        const audio = new Audio(
          `data:${res.data.mimeType || 'audio/mpeg'};base64,${res.data.audioBase64}`
        );
        cardAudioRef.current = audio;
        await audio.play();
      }
    } catch {
      showToast('Could not play audio right now.', true);
    }
  };

  const handleSaveScheme = async (scheme) => {
    if (!isAuthenticated) {
      showToast('Please log in (or use Demo Login) to save schemes.', true);
      navigate('/login');
      return;
    }

    setSavingId(scheme.id);
    try {
      await apiClient.post('/api/schemes/saved', {
        scheme_name: scheme.name,
        level: scheme.level,
        ministry: scheme.ministry,
        benefit_amount: scheme.benefitAmount,
        why_you_qualify: scheme.whyYouQualify,
        required_documents: scheme.requiredDocuments || [],
        official_url: scheme.officialUrl
      });
      setSavedNames((prev) => new Set([...prev, scheme.name]));
      showToast(`${t('saved')}: ${scheme.name}`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not save scheme.', true);
    } finally {
      setSavingId(null);
    }
  };

  const toggleCompare = (schemeId) => {
    setCompareIds((prev) => {
      if (prev.includes(schemeId)) return prev.filter((id) => id !== schemeId);
      if (prev.length >= 2) return [prev[1], schemeId];
      return [...prev, schemeId];
    });
  };

  const schemesList = displayData?.schemes || [];
  const filteredAndSortedSchemes = useMemo(() => {
    const filtered = schemesList.filter((s) =>
      levelFilter === 'All' ? true : s.level === levelFilter
    );
    return [...filtered].sort((a, b) => {
      if (sortBy === 'urgent') {
        const aOpen = isOpenYearRound(a.deadline) ? 1 : 0;
        const bOpen = isOpenYearRound(b.deadline) ? 1 : 0;
        if (aOpen !== bOpen) return aOpen - bOpen;
      }
      return parseMatchNumber(b.matchScore) - parseMatchNumber(a.matchScore);
    });
  }, [schemesList, levelFilter, sortBy]);

  const selectedCompareSchemes = schemesList.filter((s) => compareIds.includes(s.id));
  const familyCheckEntries = Object.values(familyChecks);
  const totalFamilySchemes = familyCheckEntries.reduce((sum, item) => sum + item.count, 0);

  const labelClass = 'block text-xs font-bold mb-1.5 sp-text';
  const inputStyle = {
    backgroundColor: 'var(--bg-subtle)',
    borderColor: 'var(--border-color)',
    color: 'var(--text-primary)'
  };
  const inputClass =
    'w-full rounded-xl border px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#D96B43]/40 focus:border-[#D96B43] transition-all min-h-[44px]';

  return (
    <main className="max-w-[1240px] mx-auto px-3 sm:px-6 lg:px-8 my-4 sm:my-6 space-y-5 animate-soft-enter">
      {toast.message && (
        <div
          className="fixed top-20 right-4 left-4 sm:left-auto sm:right-5 z-50 px-4 py-3 rounded-2xl shadow-lg border text-xs sm:text-sm font-bold flex items-center gap-2"
          style={{
            backgroundColor: toast.isError ? '#FEF2F2' : 'var(--bg-card)',
            borderColor: toast.isError ? '#FECACA' : '#10B981',
            color: toast.isError ? '#B91C1C' : '#059669'
          }}
        >
          {toast.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Warm Rural & Urban Bharat Community Hero Banner */}
      <BharatCommunityBanner />

      {/* Household / Family Member Quick-Switcher Bar */}
      <div
        className="sp-card rounded-2xl p-3.5 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold mr-1 sp-text">
            <Users className="w-4 h-4 text-[#D96B43]" />
            <span>Check for Family:</span>
          </span>
          {FAMILY_PRESETS.map((preset) => {
            const active = activeFamilyId === preset.id;
            const checkedInfo = familyChecks[preset.id];
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleFamilySelect(preset)}
                disabled={loading}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all min-h-[36px] cursor-pointer ${
                  active ? 'bg-[#D96B43] border-[#D96B43] text-white shadow-sm' : 'hover:border-[#D96B43]'
                }`}
                style={active ? undefined : inputStyle}
              >
                {preset.label}
                {checkedInfo ? ` (${checkedInfo.count})` : ''}
              </button>
            );
          })}
        </div>

        {familyCheckEntries.length >= 2 && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Total Family Potential Benefits: {totalFamilySchemes} schemes across{' '}
              {familyCheckEntries.length} members
            </span>
          </div>
        )}
      </div>

      {/* Adaptive Split-Screen Workspace */}
      <div className="flex flex-col lg:flex-row gap-5 sm:gap-6 items-start">
        {/* LEFT CITIZEN PROFILE CARD */}
        <aside
          className="w-full lg:w-[35%] static lg:sticky lg:top-20 sp-card rounded-3xl shadow-sm p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)'
          }}
        >
          <div
            className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div>
              <h1 className="text-lg font-extrabold sp-text">{t('profileTitle')}</h1>
              <p className="text-xs font-medium sp-muted mt-0.5">{t('profileSubtitle')}</p>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="sp-subtle shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-[#5B6EC7] hover:border-[#5B6EC7] min-h-[36px] cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>{t('fillDemo')}</span>
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runDiscovery(filters, lang);
            }}
            className="space-y-4"
          >
            <div>
              <label className={labelClass}>{t('labelState')}</label>
              <select
                value={filters.state}
                onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                className={inputClass}
                style={inputStyle}
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>{t('labelRole')}</label>
              <select
                value={filters.role}
                onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                className={inputClass}
                style={inputStyle}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>{t('labelEducation')}</label>
              <select
                value={filters.education}
                onChange={(e) => setFilters({ ...filters, education: e.target.value })}
                className={inputClass}
                style={inputStyle}
              >
                {EDUCATION_LEVELS.map((ed) => (
                  <option key={ed} value={ed}>
                    {ed}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>{t('labelIncome')}</label>
              <select
                value={filters.income}
                onChange={(e) => setFilters({ ...filters, income: e.target.value })}
                className={inputClass}
                style={inputStyle}
              >
                {INCOME_BRACKETS.map((inc) => (
                  <option key={inc} value={inc}>
                    {inc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>{t('labelCategory')}</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className={inputClass}
                style={inputStyle}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>{t('labelGoal')}</label>
              <input
                type="text"
                value={filters.goal}
                onChange={(e) => setFilters({ ...filters, goal: e.target.value })}
                placeholder={t('goalPlaceholder')}
                className={inputClass}
                style={inputStyle}
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] px-5 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('findingSchemes')}</span>
                  </>
                ) : (
                  <>
                    <span>{t('findSchemes')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsRejectionOpen(true)}
                className="sp-subtle w-full min-h-[44px] px-4 rounded-full font-bold text-xs sm:text-sm hover:border-[#D96B43] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4 text-[#D96B43]" />
                <span>{t('decodeRejection')}</span>
              </button>
            </div>
          </form>
        </aside>

        {/* RIGHT SCHEME RESULTS FEED */}
        <section className="w-full lg:w-[65%] space-y-5">
          {loading && (
            <div
              className="sp-card rounded-3xl shadow-sm p-5 sm:p-6 space-y-4"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)'
              }}
            >
              <div className="flex items-center gap-2.5 font-extrabold text-base sp-text">
                <Sparkles className="w-5 h-5 text-emerald-600 animate-spin" />
                <span>{t('stepLoadingTitle')}</span>
              </div>
              <div className="space-y-2.5">
                {RESEARCH_STEPS.map((label, idx) => {
                  const done = idx < activeStep;
                  const active = idx === activeStep;
                  return (
                    <div
                      key={idx}
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border text-sm font-semibold ${
                        active ? 'sp-summary sp-summary-accent' : 'sp-subtle sp-muted'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : active ? (
                        <Loader2 className="w-5 h-5 text-emerald-600 animate-spin shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 sp-border shrink-0" />
                      )}
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {error && !loading && (
            <div className="p-5 rounded-3xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!loading && !displayData && (
            <div
              className="sp-card rounded-3xl shadow-sm p-6 sm:p-8 text-center space-y-5"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)'
              }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t('welcomeBadge')}</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold sp-text">{t('welcomeTitle')}</h2>
              <p className="text-sm sm:text-base sp-muted max-w-xl mx-auto leading-relaxed">
                {t('welcomeDesc')}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-1">
                <div className="p-4 rounded-2xl sp-subtle" style={inputStyle}>
                  <div className="text-xs font-extrabold text-[#D96B43] mb-1">{t('card1Title')}</div>
                  <p className="text-xs sp-muted">{t('card1Desc')}</p>
                </div>
                <div className="p-4 rounded-2xl sp-subtle" style={inputStyle}>
                  <div className="text-xs font-extrabold text-[#5B6EC7] mb-1">{t('card2Title')}</div>
                  <p className="text-xs sp-muted">{t('card2Desc')}</p>
                </div>
                <div className="p-4 rounded-2xl sp-subtle" style={inputStyle}>
                  <div className="text-xs font-extrabold text-emerald-600 mb-1">{t('card3Title')}</div>
                  <p className="text-xs sp-muted">{t('card3Desc')}</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => runDiscovery(filters, lang)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {t('showSchemesBtn')} {filters.state} ({filters.role})
                  </span>
                </button>
                <a
                  href={`https://www.google.com/maps/search/${encodeURIComponent(
                    `MeeSeva CSC center near ${filters.state}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sp-subtle inline-flex items-center gap-1.5 min-h-[48px] px-5 rounded-full text-xs sm:text-sm font-bold hover:border-[#D96B43]"
                >
                  <MapPin className="w-4 h-4 text-[#D96B43]" />
                  <span>Find Nearest MeeSeva / CSC</span>
                </a>
              </div>
            </div>
          )}

          {!loading && displayData && (
            <>
              <div className="sp-summary rounded-2xl p-4 sm:p-5 space-y-2 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold sp-summary-accent">
                    <Sparkles className="w-4 h-4 text-[#D96B43]" />
                    <span>
                      {t('aiSummaryTitle')} • {langName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {translating && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold sp-summary-accent">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        {t('translatingStatus')}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
                      {displayData.aiSource === 'gemini-live-search'
                        ? t('liveAiBadge')
                        : t('verifiedAiBadge')}
                    </span>
                  </div>
                </div>
                <p className="text-sm sm:text-base sp-text leading-relaxed font-medium">
                  {displayData.researchSummary}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'All', label: t('allSchemes') },
                    { id: 'Central Govt', label: t('centralGovt') },
                    { id: 'State Govt', label: t('stateGovt') }
                  ].map((tab) => {
                    const count =
                      tab.id === 'All'
                        ? schemesList.length
                        : schemesList.filter((s) => s.level === tab.id).length;
                    const active = levelFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setLevelFilter(tab.id)}
                        className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                          active
                            ? 'bg-[#D96B43] text-white border-[#D96B43] shadow-sm'
                            : 'hover:border-[#D96B43]'
                        }`}
                        style={
                          active
                            ? undefined
                            : {
                                backgroundColor: 'var(--bg-card)',
                                borderColor: 'var(--border-color)',
                                color: 'var(--text-secondary)'
                              }
                        }
                      >
                        {tab.label} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort schemes"
                    className="min-h-[40px] rounded-full border text-xs font-bold px-3.5 py-1.5 focus:outline-none focus:border-[#D96B43]"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <option value="match">Sort by: Highest Match</option>
                    <option value="urgent">Sort by: Urgent Deadlines</option>
                  </select>

                  {compareIds.length > 0 && (
                    <button
                      type="button"
                      disabled={compareIds.length !== 2}
                      onClick={() => setIsCompareOpen(true)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[#5B6EC7] hover:bg-indigo-600 text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>
                        {t('compareSelected')} ({compareIds.length}/2)
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {filteredAndSortedSchemes.map((scheme, index) => {
                  const isSaved = savedNames.has(scheme.name);
                  const isCompared = compareIds.includes(scheme.id);
                  const isState = scheme.level === 'State Govt';
                  const verifiedDomain = isVerifiedGovDomain(scheme.officialUrl);
                  const openYearRound = isOpenYearRound(scheme.deadline);
                  const stepsOpen = Boolean(expandedSteps[scheme.id]);

                  const timelineSteps = isState
                    ? [
                        `Prepare Checked Documents (Income, Caste, Aadhaar & ${filters.state} Residence Proof)`,
                        `Register on the Official ${filters.state} State Portal`,
                        `Complete Aadhaar / Biometric e-KYC at your nearest MeeSeva / Grama Sachivalayam / CSC`,
                        `Track Direct Benefit Transfer (DBT) status using your Application ID`
                      ]
                    : [
                        `Prepare Checked Documents (Aadhaar, Income Certificate & Bank Passbook)`,
                        `Register on the Official Central Portal (NSP / myScheme / Portal below)`,
                        `Complete Aadhaar OTP / Bank NPCI e-KYC & Institute/Officer verification`,
                        `Track Direct Benefit Transfer (DBT) payment directly into your seeded account`
                      ];

                  return (
                    <article
                      key={scheme.id || index}
                      className="sp-card rounded-2xl shadow-sm hover:shadow-md transition-shadow p-4 sm:p-6 space-y-4"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-2 flex-1 min-w-[200px]">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-xs font-bold px-3 py-1 rounded-full ${
                                isState
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-indigo-100 text-indigo-800'
                              }`}
                            >
                              {isState ? t('stateGovt') : t('centralGovt')}
                            </span>

                            <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-emerald-600 text-white">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {scheme.matchScore || 'Eligible Match'}
                            </span>

                            {verifiedDomain ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Verified .gov.in Portal
                              </span>
                            ) : (
                              <span className="sp-subtle inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full">
                                <Info className="w-3.5 h-3.5" />
                                Official Reference Link
                              </span>
                            )}
                          </div>

                          <h3 className="text-base sm:text-xl font-extrabold sp-text leading-snug">
                            {scheme.name}
                          </h3>
                          <p className="text-xs font-semibold sp-muted">{scheme.ministry}</p>
                        </div>

                        <div
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border ${
                            openYearRound
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-orange-50 text-orange-700 border-orange-200'
                          }`}
                        >
                          <span>{openYearRound ? '🟢 Open Year-Round' : '🟠 Closing Soon / Check Portal'}</span>
                          <span className="hidden sm:inline opacity-75">• {scheme.deadline}</span>
                        </div>
                      </div>

                      <div className="sp-subtle rounded-xl p-4" style={inputStyle}>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#D96B43] mb-0.5">
                          {t('benefitTitle')}
                        </div>
                        <div className="text-sm sm:text-base font-extrabold sp-text">
                          {scheme.benefitAmount}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-extrabold sp-text">{t('whyQualify')}</div>
                        <p className="text-sm sp-muted leading-relaxed">• {scheme.whyYouQualify}</p>
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold sp-text">
                          <FileCheck className="w-4 h-4 text-emerald-600" />
                          <span>{t('requiredDocs')}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(scheme.requiredDocuments || []).map((doc, dIdx) => {
                            const key = `${scheme.id}-${dIdx}`;
                            const checked = Boolean(checkedDocs[key]);
                            return (
                              <label
                                key={dIdx}
                                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all min-h-[42px] ${
                                  checked ? 'sp-summary sp-summary-accent line-through' : 'sp-subtle'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleDocCheck(scheme.id, dIdx)}
                                  className="rounded accent-emerald-600"
                                />
                                <span>{doc}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => toggleSteps(scheme.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5B6EC7] hover:underline cursor-pointer"
                        >
                          <span>View Application Steps</span>
                          {stepsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        {stepsOpen && (
                          <div className="mt-2.5 p-4 rounded-xl sp-subtle space-y-2" style={inputStyle}>
                            {timelineSteps.map((stepText, sIdx) => (
                              <div key={sIdx} className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold sp-text">
                                <span className="w-5 h-5 rounded-full bg-[#5B6EC7] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {sIdx + 1}
                                </span>
                                <span>{stepText}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t"
                        style={{ borderColor: 'var(--border-color)' }}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSpeakScheme(scheme)}
                            className="sp-subtle inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-xs font-bold cursor-pointer hover:border-[#D96B43]"
                          >
                            <Volume2 className="w-4 h-4 text-emerald-600" />
                            <span>{t('listenAloud')}</span>
                          </button>

                          <label className="sp-subtle inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-xs font-bold cursor-pointer hover:border-[#5B6EC7]">
                            <input
                              type="checkbox"
                              checked={isCompared}
                              onChange={() => toggleCompare(scheme.id)}
                              className="rounded accent-[#5B6EC7]"
                            />
                            <span>{t('compare')}</span>
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={buildWhatsAppLink(scheme)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-[#25D366]/15 hover:bg-[#25D366] text-[#128C43] hover:text-white border border-[#25D366]/40 text-xs font-bold transition-colors"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleSaveScheme(scheme)}
                            disabled={savingId === scheme.id || isSaved}
                            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                              isSaved
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'sp-subtle hover:border-[#D96B43]'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <BookmarkCheck className="w-4 h-4" />
                                <span>{t('saved')}</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-4 h-4" />
                                <span>{t('saveScheme')}</span>
                              </>
                            )}
                          </button>

                          <a
                            href={scheme.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white text-xs font-bold shadow-sm transition-colors"
                          >
                            <span>{t('applyPortal')}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>

      <DecodeRejectionModal isOpen={isRejectionOpen} onClose={() => setIsRejectionOpen(false)} />
      <CompareSchemesModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        schemes={selectedCompareSchemes}
      />
    </main>
  );
}
