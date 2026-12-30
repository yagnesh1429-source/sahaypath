import React, { useEffect, useState } from 'react';
import { Award, Check, FileText, Loader2, Scale, ShieldCheck, X } from 'lucide-react';
import apiClient from '../api/client';

export default function CompareSchemesModal({ isOpen, onClose, schemes }) {
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || schemes.length !== 2) return;
    setLoading(true);
    setError('');
    setComparison(null);

    apiClient
      .post('/api/schemes/compare', {
        schemeA: schemes[0],
        schemeB: schemes[1]
      })
      .then((res) => setComparison(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Comparison failed.'))
      .finally(() => setLoading(false));
  }, [isOpen, schemes]);

  if (!isOpen || schemes.length !== 2) return null;
  const [schemeA, schemeB] = schemes;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
    >
      <div
        className="sp-card rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-4 border-b rounded-t-3xl"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#5B6EC7]/15 flex items-center justify-center">
              <Scale className="w-5 h-5 text-[#5B6EC7]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold sp-text">Compare Schemes Side-by-Side</h2>
              <p className="text-xs font-medium sp-muted">
                Payout comparison, shared documents &amp; &ldquo;Can I claim both?&rdquo; check
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sp-subtle p-2 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[schemeA, schemeB].map((s, idx) => (
              <div key={s.id || idx} className="sp-subtle p-4 rounded-2xl space-y-1.5">
                <span
                  className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    s.level === 'State Govt'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {s.level}
                </span>
                <h3 className="font-extrabold sp-text text-sm">{s.name}</h3>
                <p className="text-xs sp-muted">{s.ministry}</p>
                <p className="text-sm font-extrabold text-emerald-600 pt-1">{s.benefitAmount}</p>
              </div>
            ))}
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center py-10 gap-3 sp-muted">
              <Loader2 className="w-7 h-7 animate-spin text-[#D96B43]" />
              <p className="text-sm font-semibold">Comparing payouts and document overlap...</p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
              {error}
            </div>
          )}

          {comparison && !loading && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="sp-summary p-4 rounded-2xl space-y-1">
                  <div className="flex items-center gap-2 text-xs font-extrabold sp-summary-accent">
                    <Award className="w-4 h-4" />
                    <span>Higher Payout Advantage</span>
                  </div>
                  <p className="text-sm font-extrabold sp-text">{comparison.higherPayoutWinner}</p>
                  <p className="text-xs sp-muted leading-relaxed">{comparison.payoutComparison}</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50 space-y-1 text-slate-900">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Can I Claim Both?</span>
                  </div>
                  <p className="text-sm font-extrabold">{comparison.canClaimBoth}</p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {comparison.conflictAnalysis}
                  </p>
                </div>
              </div>

              <div className="sp-subtle p-4 rounded-2xl space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold sp-text">
                  <FileText className="w-4 h-4 text-[#5B6EC7]" />
                  <span>Documents You Only Need to Prepare Once</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(comparison.documentOverlap || []).map((doc, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {doc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#1E2433] text-white text-sm">
                <span className="font-extrabold text-[#F4C95D]">Helpful Tip: </span>
                {comparison.recommendation}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
