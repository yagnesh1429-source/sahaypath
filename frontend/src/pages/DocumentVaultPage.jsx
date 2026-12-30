import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileCheck2, FileUp, Loader2, ShieldCheck, Trash2 } from 'lucide-react';
import apiClient from '../api/client';
import { useLanguage } from '../context/LanguageContext';

const DOC_TYPES = [
  'Income Certificate',
  'Caste / Community Certificate',
  'Aadhaar Card',
  'Bonafide / College ID Certificate',
  'Ration / Rice Card',
  'Previous Year Marksheet',
  'Land Record / Pattadar Passbook'
];

export default function DocumentVaultPage() {
  const { t } = useLanguage();
  const [documents, setDocuments] = useState([]);
  const [docType, setDocType] = useState('Income Certificate');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fetchDocuments = async () => {
    setLoadingList(true);
    try {
      const res = await apiClient.get('/api/documents');
      setDocuments(res.data.documents || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load documents.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a JPG, PNG, WebP, or PDF file.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('docType', docType);

      const res = await apiClient.post('/api/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setDocuments((prev) => [res.data.document, ...prev]);
      setSelectedFile(null);
      e.target.reset();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload & verification failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/api/documents/${id}`);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete document.');
    }
  };

  const fieldStyle = {
    backgroundColor: 'var(--bg-subtle)',
    borderColor: 'var(--border-color)',
    color: 'var(--text-primary)'
  };

  return (
    <main className="max-w-[1240px] mx-auto px-3 sm:px-6 lg:px-8 my-5 sm:my-6 space-y-6 animate-soft-enter">
      <div
        className="sp-card rounded-3xl shadow-sm p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        <h1 className="text-lg sm:text-xl font-extrabold sp-text flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-emerald-600" />
          <span>{t('vaultTitle')}</span>
        </h1>
        <p className="text-xs sm:text-sm sp-muted mt-0.5">{t('vaultSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <section
          className="lg:col-span-5 sp-card rounded-3xl shadow-sm p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)'
          }}
        >
          <div className="flex items-center gap-2 text-base font-extrabold sp-text">
            <FileUp className="w-5 h-5 text-[#D96B43]" />
            <span>{t('uploadCardTitle')}</span>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-xs font-bold sp-text mb-1.5">{t('certType')}</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#D96B43]/40 focus:border-[#D96B43]"
                style={fieldStyle}
              >
                {DOC_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold sp-text mb-1.5">{t('chooseFile')}</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-xs font-semibold sp-muted file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#5B6EC7] file:text-white hover:file:bg-indigo-600 border rounded-2xl p-2"
                style={fieldStyle}
                required
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full min-h-[48px] px-5 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('checkingCert')}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('uploadVerifyBtn')}</span>
                </>
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-4">
          {loadingList ? (
            <div className="sp-card rounded-3xl p-10 flex items-center justify-center gap-2 font-bold sp-muted">
              <Loader2 className="w-5 h-5 animate-spin text-[#D96B43]" />
              <span>{t('loadingVault')}</span>
            </div>
          ) : documents.length === 0 ? (
            <div className="sp-card rounded-3xl p-10 text-center space-y-2">
              <p className="text-base font-extrabold sp-text">{t('vaultEmptyTitle')}</p>
              <p className="text-sm sp-muted">{t('vaultEmptyDesc')}</p>
            </div>
          ) : (
            documents.map((doc) => (
              <article
                key={doc.id}
                className="sp-card rounded-2xl shadow-sm p-5 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)'
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('verified')}
                      </span>
                      <span className="text-xs font-bold text-[#D96B43]">{doc.doc_type}</span>
                    </div>
                    <h2 className="text-sm font-extrabold sp-text mt-1.5">{doc.file_name}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(doc.id)}
                    className="sp-subtle p-2 rounded-full hover:text-red-600 cursor-pointer"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="sp-subtle p-4 rounded-xl space-y-2 text-xs sm:text-sm" style={fieldStyle}>
                  <div>
                    <span className="font-extrabold sp-text">{t('aiSummaryLabel')} </span>
                    <span className="sp-muted">{doc.ai_summary}</span>
                  </div>
                  <div className="pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <span className="font-extrabold text-emerald-600">{t('eligibilityNotesLabel')} </span>
                    <span className="sp-muted">{doc.eligibility_notes}</span>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
