import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckSquare,
  ExternalLink,
  Loader2,
  MapPin,
  Printer,
  Share2,
  ShieldCheck,
  Trash2,
  X
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAgentAction } from '../context/AgentActionContext';
import SahayPathLogo from '../components/SahayPathLogo';

export default function SavedSchemesPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { filters } = useAgentAction();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSlip, setShowSlip] = useState(false);

  const selectedState = user?.state || filters.state || 'Andhra Pradesh';
  const mapsLocatorUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    `MeeSeva CSC center near ${selectedState}`
  )}`;

  const loadSaved = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/api/schemes/saved');
      setSchemes(res.data.schemes || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load saved schemes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/api/schemes/saved/${id}`);
      setSchemes((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove scheme.');
    }
  };

  const consolidatedDocs = useMemo(() => {
    const set = new Set();
    schemes.forEach((s) => {
      (s.required_documents || []).forEach((doc) => set.add(doc));
    });
    return Array.from(set);
  }, [schemes]);

  const slipWhatsAppUrl = useMemo(() => {
    const schemeLines = schemes
      .map((s) => `• ${s.scheme_name} (${s.official_url})`)
      .join('\n');
    const docLines = consolidatedDocs.map((d) => `☐ ${d}`).join('\n');
    const text = [
      `*SahayPath MeeSeva / CSC Checklist*`,
      `Citizen: ${user?.name || 'Citizen'} (${selectedState})`,
      '',
      '*Schemes:*',
      schemeLines,
      '',
      '*Required Documents:*',
      docLines,
      '',
      'Safety Tip: Government welfare applications are free—never pay middlemen or share OTPs.'
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [schemes, consolidatedDocs, user, selectedState]);

  const buildCardWhatsApp = (s) => {
    const docs = (s.required_documents || []).map((d) => `• ${d}`).join('\n');
    const text = `*${s.scheme_name}* (${s.level})\nBenefit: ${s.benefit_amount}\n\nDocuments:\n${docs}\n\nPortal: ${s.official_url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <main className="max-w-[1240px] mx-auto px-3 sm:px-6 lg:px-8 my-5 sm:my-6 space-y-6 animate-soft-enter">
      <div
        className="sp-card flex flex-wrap items-center justify-between gap-4 rounded-3xl shadow-sm p-5 sm:p-6 no-print"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold sp-text flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#D96B43]" />
            <span>{t('savedTitle')}</span>
          </h1>
          <p className="text-xs sm:text-sm sp-muted mt-0.5">{t('savedSubtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={mapsLocatorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sp-subtle inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-bold hover:border-[#D96B43]"
          >
            <MapPin className="w-4 h-4 text-[#D96B43]" />
            <span>Nearest MeeSeva / CSC</span>
          </a>

          <button
            type="button"
            onClick={() => setShowSlip(true)}
            disabled={schemes.length === 0}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white text-xs sm:text-sm font-bold shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t('generateSlip')}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold no-print">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 sp-muted gap-2 font-bold no-print">
          <Loader2 className="w-5 h-5 animate-spin text-[#D96B43]" />
          <span>{t('loadingSaved')}</span>
        </div>
      ) : schemes.length === 0 ? (
        <div
          className="sp-card rounded-3xl shadow-sm p-10 text-center space-y-3 no-print"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)'
          }}
        >
          <p className="text-lg font-extrabold sp-text">{t('noSavedTitle')}</p>
          <p className="text-sm sp-muted">{t('noSavedDesc')}</p>
          <Link
            to="/"
            className="inline-flex items-center min-h-[44px] px-6 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white text-sm font-bold"
          >
            {t('navDiscover')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 no-print">
          {schemes.map((s) => (
            <div
              key={s.id}
              className="sp-card rounded-2xl shadow-sm p-5 sm:p-6 flex flex-col justify-between space-y-4"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)'
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      s.level === 'State Govt'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {s.level === 'State Govt' ? t('stateGovt') : t('centralGovt')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    className="sp-subtle p-2 rounded-full hover:text-red-600 cursor-pointer"
                    title="Remove bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h2 className="text-base sm:text-lg font-extrabold sp-text">{s.scheme_name}</h2>
                <p className="text-xs font-semibold sp-muted">{s.ministry}</p>
                <div className="sp-subtle p-3.5 rounded-xl text-sm font-extrabold text-emerald-600">
                  {s.benefit_amount}
                </div>
                <p className="text-sm sp-muted leading-relaxed">{s.why_you_qualify}</p>

                <div>
                  <p className="text-xs font-extrabold sp-text mb-1">{t('requiredDocs')}</p>
                  <ul className="text-xs font-semibold sp-muted list-disc list-inside space-y-0.5">
                    {(s.required_documents || []).map((doc, idx) => (
                      <li key={idx}>{doc}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div
                className="pt-3 border-t flex flex-wrap items-center justify-end gap-2"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <a
                  href={buildCardWhatsApp(s)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-[#25D366]/15 hover:bg-[#25D366] text-[#128C43] hover:text-white border border-[#25D366]/40 text-xs font-bold transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={s.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white text-xs font-bold"
                >
                  <span>{t('applyPortal')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Print-ready White MeeSeva / CSC Handover Slip */}
      {showSlip && (
        <div
          className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 print:static print:bg-white print:p-0"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
        >
          <div className="bg-white text-slate-900 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#E8DFD3] print:border-0 print:rounded-none print:max-h-none">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 bg-[#1E2433] text-white rounded-t-3xl no-print">
              <span className="font-bold text-sm">{t('slipHeading')}</span>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={slipWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#25D366] hover:bg-[#1EB958] text-white text-xs font-bold"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={mapsLocatorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Find Nearest MeeSeva / CSC</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t('printSlip')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSlip(false)}
                  className="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
                <SahayPathLogo forceDarkText />
                <div className="text-right text-xs text-slate-600">
                  <div className="font-extrabold text-slate-900 text-sm">{t('slipHeading')}</div>
                  <div>Citizen: {user?.name || 'Citizen'}</div>
                  <div>
                    State: {selectedState} | Date: {new Date().toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Safety Tip: Government welfare applications are free—never pay middlemen or share
                  OTPs.
                </span>
              </div>

              <div className="overflow-x-auto">
                <h3 className="text-sm font-extrabold text-slate-900 mb-2">
                  {t('slipSec1')} ({schemes.length})
                </h3>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900">
                      <th className="p-2.5 border border-slate-200">Scheme Name</th>
                      <th className="p-2.5 border border-slate-200">Level</th>
                      <th className="p-2.5 border border-slate-200">Official Portal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schemes.map((s) => (
                      <tr key={s.id}>
                        <td className="p-2.5 border border-slate-200 font-bold">{s.scheme_name}</td>
                        <td className="p-2.5 border border-slate-200">{s.level}</td>
                        <td className="p-2.5 border border-slate-200 text-indigo-700 break-all">
                          {s.official_url}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-900 mb-2">{t('slipSec2')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {consolidatedDocs.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
                    >
                      <CheckSquare className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
