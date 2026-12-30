import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, PhoneCall, ShieldAlert, X } from 'lucide-react';
import apiClient from '../api/client';

const SAMPLE_NOTICES = [
  'NSP Alert: Application marked Defective - Bank Account not seeded with Aadhaar NPCI mapper.',
  'JnanaBhumi Status: Rejected due to Income Certificate older than 6 months / MRO mismatch.',
  'PM-KISAN: FTO Pending - Land Seeding NO and eKYC incomplete.'
];

export default function DecodeRejectionModal({ isOpen, onClose }) {
  const [rejectionText, setRejectionText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleDecode = async (e) => {
    e.preventDefault();
    if (!rejectionText.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await apiClient.post('/api/schemes/decode-rejection', { rejectionText });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not analyze rejection message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
    >
      <div
        className="sp-card rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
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
            <div className="w-9 h-9 rounded-2xl bg-[#D96B43]/15 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-[#D96B43]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold sp-text">Decode Rejection SMS or Notice</h2>
              <p className="text-xs font-medium sp-muted">
                Paste any government SMS to get a simple 3-step fix plan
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
          <div>
            <p className="text-xs font-bold sp-muted mb-2">Try a sample notice</p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_NOTICES.map((sample, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRejectionText(sample)}
                  className="sp-subtle text-left text-xs font-semibold px-3 py-1.5 rounded-full hover:border-[#D96B43] cursor-pointer"
                >
                  {sample.slice(0, 50)}...
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleDecode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold sp-text mb-1.5">
                Rejection SMS or Portal Message
              </label>
              <textarea
                rows={4}
                value={rejectionText}
                onChange={(e) => setRejectionText(e.target.value)}
                placeholder="Paste the exact SMS or rejection text here..."
                className="w-full rounded-2xl border px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D96B43]/40 focus:border-[#D96B43]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)'
                }}
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="sp-subtle px-4 py-2 rounded-full text-sm font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white text-sm font-bold shadow-sm disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Reading notice...</span>
                  </>
                ) : (
                  <span>Get 3-Step Fix Plan</span>
                )}
              </button>
            </div>
          </form>

          {result && (
            <div className="sp-summary rounded-2xl p-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-600 text-white px-3 py-1 rounded-full">
                <AlertTriangle className="w-3.5 h-3.5" />
                {result.severity || 'Can be fixed'}
              </span>

              <div>
                <h3 className="text-sm font-extrabold sp-text mb-1">What This Means</h3>
                <p className="text-sm sp-muted leading-relaxed">{result.reasonSummary}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-extrabold sp-text">3 Easy Steps to Fix It</h3>
                {(result.stepsToFix || []).map((step, idx) => (
                  <div
                    key={idx}
                    className="sp-card flex items-start gap-2.5 p-3 rounded-xl text-sm sp-text"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Step {idx + 1}:</strong> {step}
                    </span>
                  </div>
                ))}
              </div>

              {result.helplineTip && (
                <div className="sp-card flex items-start gap-2 text-xs font-semibold sp-text p-3 rounded-xl">
                  <PhoneCall className="w-4 h-4 text-[#D96B43] shrink-0 mt-0.5" />
                  <span>{result.helplineTip}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
