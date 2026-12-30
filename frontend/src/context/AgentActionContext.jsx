import React, { createContext, useCallback, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from './LanguageContext';

const AgentActionContext = createContext(null);

export const DEFAULT_FILTERS = {
  state: 'Andhra Pradesh',
  role: 'Student',
  education: 'Undergraduate (B.Tech / Degree)',
  income: 'Below ₹2.5 Lakhs',
  category: 'All / General',
  goal: ''
};

const VALID_INCOMES = new Set([
  'Below ₹1 Lakh',
  'Below ₹2.5 Lakhs',
  '₹2.5 Lakhs – ₹5 Lakhs',
  '₹5 Lakhs – ₹8 Lakhs',
  'Above ₹8 Lakhs'
]);

export function AgentActionProvider({ children }) {
  const navigate = useNavigate();
  const { lang, setLang, langName } = useLanguage();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [pendingVoiceSearch, setPendingVoiceSearch] = useState(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const openVoiceAssistant = useCallback(() => {
    setIsVoiceModalOpen(true);
  }, []);

  const executeAgentAction = useCallback(
    (agentAction, detectedLanguageCode) => {
      if (!agentAction || !agentAction.type) return;

      const shortLangMap = {
        'te-IN': 'te',
        'hi-IN': 'hi',
        'en-IN': 'en',
        Telugu: 'te',
        Hindi: 'hi',
        English: 'en'
      };
      const resolvedShort =
        (detectedLanguageCode && shortLangMap[detectedLanguageCode]) || lang;

      if (detectedLanguageCode && shortLangMap[detectedLanguageCode]) {
        setLang(shortLangMap[detectedLanguageCode]);
      }

      switch (agentAction.type) {
        case 'SEARCH_SCHEMES': {
          const incoming = agentAction.filters || {};
          const nextFilters = {
            state: incoming.state || DEFAULT_FILTERS.state,
            role: incoming.role || DEFAULT_FILTERS.role,
            education:
              incoming.education ||
              (incoming.role && incoming.role !== 'Student'
                ? 'Not Applicable'
                : DEFAULT_FILTERS.education),
            income: VALID_INCOMES.has(incoming.income) ? incoming.income : DEFAULT_FILTERS.income,
            category: incoming.category || DEFAULT_FILTERS.category,
            goal: incoming.goal || ''
          };
          setFilters(nextFilters);
          setPendingVoiceSearch({
            filters: nextFilters,
            targetLang: resolvedShort,
            timestamp: Date.now()
          });
          navigate('/');
          break;
        }
        case 'TRANSLATE_RESULTS': {
          const targetShort = shortLangMap[agentAction.targetLanguage] || resolvedShort || 'te';
          setLang(targetShort);
          navigate('/');
          break;
        }
        case 'OPEN_DOCUMENT_VAULT': {
          navigate('/documents');
          break;
        }
        case 'OPEN_SAVED_SCHEMES': {
          navigate('/saved');
          break;
        }
        default:
          break;
      }
    },
    [lang, setLang, navigate]
  );

  return (
    <AgentActionContext.Provider
      value={{
        language: langName,
        filters,
        setFilters,
        pendingVoiceSearch,
        setPendingVoiceSearch,
        isVoiceModalOpen,
        setIsVoiceModalOpen,
        openVoiceAssistant,
        executeAgentAction
      }}
    >
      {children}
    </AgentActionContext.Provider>
  );
}

export function useAgentAction() {
  const ctx = useContext(AgentActionContext);
  if (!ctx) throw new Error('useAgentAction must be used inside AgentActionProvider');
  return ctx;
}
