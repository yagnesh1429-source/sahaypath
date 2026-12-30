import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  Mic,
  Play,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import apiClient from '../api/client';
import { useAgentAction } from '../context/AgentActionContext';
import { useLanguage } from '../context/LanguageContext';

const QUICK_PROMPTS = [
  { label: 'Telangana farmer solar', text: 'I am a farmer in Telangana needing solar pump subsidy' },
  { label: 'AP B.Tech scholarship', text: 'I am an engineering student in Andhra Pradesh looking for scholarships' },
  { label: 'తెలుగు స్కాలర్‌షిప్', text: 'ఆంధ్రప్రదేశ్ విద్యార్థులకు స్కాలర్‌షిప్ పథకాలు చూపించు' },
  { label: 'हिंदी किसान योजना', text: 'तेलंगाना के किसानों के लिए सोलर पंप और सरकारी योजनाएं खोजें' }
];

function stripMarkdown(text = '') {
  return String(text)
    .replace(/[*#_`~>]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function AudioBars({ active, light = true }) {
  const heights = ['42%', '85%', '100%', '62%', '88%'];
  return (
    <div className="flex items-center gap-[3px] h-4" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full ${light ? 'bg-white' : 'bg-emerald-600'} ${
            active ? 'eq-bar' : 'opacity-70'
          }`}
          style={{
            height: active ? h : '36%',
            animationDelay: `${i * 0.1}s`
          }}
        />
      ))}
    </div>
  );
}

export default function VoiceAgentWidget() {
  const { isVoiceModalOpen, setIsVoiceModalOpen, executeAgentAction } = useAgentAction();
  const { langName, ttsCode, t } = useLanguage();

  const [mode, setMode] = useState('speech');
  const [messages, setMessages] = useState([
    { id: 'welcome', sender: 'ai', text: t('voiceWelcome'), languageCode: ttsCode }
  ]);
  const [textInput, setTextInput] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micMode, setMicMode] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [error, setError] = useState('');

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const finalTranscriptRef = useRef('');
  const audioElRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome' ? { ...m, text: t('voiceWelcome'), languageCode: ttsCode } : m))
    );
  }, [t, ttsCode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isVoiceModalOpen, liveTranscript]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      mediaRecorderRef.current?.stop?.();
      stopAllAudio();
    };
  }, []);

  const unlockBrowserAudio = () => {
    if (typeof window === 'undefined') return;
    try {
      if (!audioElRef.current) audioElRef.current = new Audio();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        window.speechSynthesis.speak(silent);
        window.speechSynthesis.cancel();
      }
      audioElRef.current.src =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      audioElRef.current.volume = 0.01;
      audioElRef.current.play().catch(() => {});
    } catch {
      // ignore
    }
  };

  const stopAllAudio = () => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      }
    } catch {
      // ignore
    }
    setIsSpeaking(false);
    setSpeakingMsgId(null);
  };

  const playBackendMp3 = async (cleanText, langCode, msgId = null) => {
    try {
      const res = await apiClient.post('/api/assistant/speak', { text: cleanText, lang: langCode });
      if (!res.data?.audioBase64) return;

      const audio = audioElRef.current || new Audio();
      audioElRef.current = audio;
      audio.src = `data:${res.data.mimeType || 'audio/mpeg'};base64,${res.data.audioBase64}`;
      audio.volume = 1;
      audio.onplay = () => {
        setIsSpeaking(true);
        setSpeakingMsgId(msgId);
      };
      audio.onended = () => {
        setIsSpeaking(false);
        setSpeakingMsgId(null);
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        setSpeakingMsgId(null);
      };
      await audio.play();
    } catch {
      setIsSpeaking(false);
      setSpeakingMsgId(null);
    }
  };

  const speakReply = async (replyText, langCode = 'en-IN', msgId = null, forceSpeak = false) => {
    if (!forceSpeak && !autoSpeak) return;
    const cleanText = stripMarkdown(replyText);
    if (!cleanText || typeof window === 'undefined') return;

    stopAllAudio();
    const targetLang = (langCode || ttsCode || 'en-IN').toLowerCase();
    const targetPrefix = targetLang.split('-')[0];

    const voices = 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : [];
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLang) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));

    if (!matchingVoice || targetPrefix !== 'en') {
      setIsSpeaking(true);
      setSpeakingMsgId(msgId);
      await playBackendMp3(cleanText, targetLang, msgId);
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.voice = matchingVoice;
      utterance.lang = matchingVoice.lang || langCode || 'en-IN';
      utterance.rate = 0.95;
      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingMsgId(msgId);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingMsgId(null);
      };
      utterance.onerror = () => playBackendMp3(cleanText, targetLang, msgId);
      window.speechSynthesis.speak(utterance);
    } catch {
      await playBackendMp3(cleanText, targetLang, msgId);
    }
  };

  const handleAgentResponse = (data) => {
    const aiMsgId = `a-${Date.now() + 1}`;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: data.transcript || 'Voice message' },
      {
        id: aiMsgId,
        sender: 'ai',
        text: data.spokenReply,
        languageCode: data.detectedLanguageCode || ttsCode,
        actionType: data.agentAction?.type
      }
    ]);
    speakReply(data.spokenReply, data.detectedLanguageCode || ttsCode, aiMsgId);

    if (data.agentAction && data.agentAction.type !== 'NONE') {
      executeAgentAction(data.agentAction, data.detectedLanguageCode);
    }
  };

  const sendTextMessage = async (msgText) => {
    const cleaned = (msgText ?? textInput).trim();
    if (!cleaned || isProcessing) return;

    unlockBrowserAudio();
    setTextInput('');
    setLiveTranscript('');
    setError('');
    setIsProcessing(true);

    try {
      const res = await apiClient.post('/api/assistant/voice-agent', {
        text: cleaned,
        preferredLanguage: langName
      });
      handleAgentResponse(res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not reach assistant.');
    } finally {
      setIsProcessing(false);
    }
  };

  const startMediaRecorderFallback = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Microphone not available in this browser. Please switch to Text Mode.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const resolvedMime = recorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: resolvedMime });

        if (audioBlob.size < 200) {
          setError('Recording was too short. Please speak clearly and tap Stop.');
          return;
        }

        setIsProcessing(true);
        try {
          const formData = new FormData();
          const ext = resolvedMime.includes('mp4') ? 'm4a' : 'webm';
          formData.append('audio', audioBlob, `voice-query.${ext}`);
          formData.append('preferredLanguage', langName);

          const res = await apiClient.post('/api/assistant/voice-agent', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          handleAgentResponse(res.data);
        } catch (err) {
          setError(err.response?.data?.error || err.message || 'Voice upload failed.');
        } finally {
          setIsProcessing(false);
        }
      };

      recorder.start();
      setMicMode('media-recorder');
      setIsListening(true);
    } catch (err) {
      setError(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow mic access or switch to Text Mode.'
          : 'Could not start microphone. Please switch to Text Mode.'
      );
    }
  };

  const startListening = async () => {
    unlockBrowserAudio();
    stopAllAudio();
    setError('');
    setLiveTranscript('');
    finalTranscriptRef.current = '';

    const SpeechRecognitionAPI =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (SpeechRecognitionAPI) {
      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = ttsCode || 'en-IN';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
          let interim = '';
          let finalText = '';
          for (let i = 0; i < event.results.length; i++) {
            const piece = event.results[i][0].transcript;
            if (event.results[i].isFinal) finalText += piece + ' ';
            else interim += piece;
          }
          const combined = (finalText + interim).trim();
          finalTranscriptRef.current = combined;
          setLiveTranscript(combined);
          setTextInput(combined);
        };

        recognition.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setError('Microphone permission denied. Please allow mic access or use Text Mode.');
            setIsListening(false);
          } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
            recognition.stop();
            setIsListening(false);
            startMediaRecorderFallback();
          }
        };

        recognition.onend = () => setIsListening(false);

        recognitionRef.current = recognition;
        recognition.start();
        setMicMode('speech-recognition');
        setIsListening(true);
        return;
      } catch {
        // fallback below
      }
    }

    await startMediaRecorderFallback();
  };

  const stopAndSend = () => {
    if (micMode === 'speech-recognition' && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      const captured = (finalTranscriptRef.current || textInput).trim();
      if (captured) sendTextMessage(captured);
      else setError('No speech heard. Please try again or type your message.');
      return;
    }

    if (micMode === 'media-recorder' && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsListening(false);
    }
  };

  const cancelListening = () => {
    recognitionRef.current?.abort?.();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  };

  return (
    <div
      className={`fixed z-50 no-print ${
        isVoiceModalOpen
          ? 'inset-x-3 bottom-3 w-auto sm:inset-auto sm:right-6 sm:bottom-6 sm:w-[400px]'
          : 'right-4 bottom-4 sm:right-6 sm:bottom-6'
      }`}
    >
      {!isVoiceModalOpen ? (
        <button
          type="button"
          onClick={() => {
            unlockBrowserAudio();
            setIsVoiceModalOpen(true);
          }}
          aria-label="Open SahayPath Voice Assistant"
          className="flex items-center gap-3 px-4 py-3 rounded-full bg-gradient-to-r from-[#5B6EC7] to-[#D96B43] hover:opacity-95 text-white shadow-lg transition-all cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
            {isSpeaking ? <AudioBars active /> : <Mic className="w-5 h-5" />}
          </span>
          <div className="text-left pr-1">
            <div className="text-xs font-extrabold flex items-center gap-1">
              <span>{t('voiceSahayak')}</span>
              <Sparkles className="w-3.5 h-3.5 text-[#F4C95D]" />
            </div>
            <div className="text-[11px] text-white/90 font-semibold">తెలుగు • हिंदी • EN</div>
          </div>
        </button>
      ) : (
        <div
          className="sp-card w-full rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)'
          }}
        >
          <div className="bg-gradient-to-r from-[#5B6EC7] to-[#D96B43] text-white px-4 py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <AudioBars active={isListening || isSpeaking || isProcessing} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold leading-tight truncate">{t('voiceHelperTitle')}</h3>
                <p className="text-[11px] text-white/90 font-semibold truncate">
                  {isListening
                    ? t('listeningStatus')
                    : isSpeaking
                    ? t('aiSpeaking')
                    : isProcessing
                    ? t('thinkingStatus')
                    : t('readyStatus')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) stopAllAudio();
                  setAutoSpeak((v) => !v);
                }}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelListening();
                  stopAllAudio();
                  setIsVoiceModalOpen(false);
                }}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="p-2 border-b grid grid-cols-2 gap-1.5"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
          >
            <button
              type="button"
              onClick={() => setMode('speech')}
              className={`py-2 px-3 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'speech' ? 'bg-[#D96B43] text-white shadow-sm' : 'sp-muted'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="truncate">{t('modeSpeech')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`py-2 px-3 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'text' ? 'bg-[#5B6EC7] text-white shadow-sm' : 'sp-muted'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="truncate">{t('modeText')}</span>
            </button>
          </div>

          <div
            className="h-52 sm:h-56 overflow-y-auto p-3.5 space-y-3"
            style={{ backgroundColor: 'var(--bg-page)' }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-medium leading-relaxed shadow-sm space-y-1.5 ${
                    m.sender === 'user' ? 'bg-[#D96B43] text-white rounded-br-sm' : 'sp-card rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.sender === 'ai' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          unlockBrowserAudio();
                          if (speakingMsgId === m.id && isSpeaking) stopAllAudio();
                          else speakReply(m.text, m.languageCode || ttsCode, m.id, true);
                        }}
                        className="sp-subtle inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-emerald-600 cursor-pointer"
                      >
                        {speakingMsgId === m.id && isSpeaking ? (
                          <>
                            <Square className="w-2.5 h-2.5 fill-current" />
                            <span>{t('stopVoice')}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>{t('replayVoice')}</span>
                          </>
                        )}
                      </button>

                      {m.actionType && m.actionType !== 'NONE' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                          {m.actionType.replace(/_/g, ' ').toLowerCase()}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isListening && liveTranscript && (
              <div className="sp-summary sp-summary-accent p-3 rounded-2xl text-xs font-semibold">
                &ldquo;{liveTranscript}&rdquo;
              </div>
            )}

            {isSpeaking && (
              <div className="sp-summary sp-summary-accent inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold">
                <AudioBars active light={false} />
                <span>🔊 {t('aiSpeaking')}</span>
              </div>
            )}

            {isProcessing && (
              <div className="sp-card inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold sp-muted">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D96B43]" />
                <span>{t('thinkingStatus')}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div
            className="px-3 py-2 border-t flex gap-1.5 overflow-x-auto"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
          >
            {QUICK_PROMPTS.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendTextMessage(q.text)}
                className="sp-subtle shrink-0 text-[11px] font-bold px-3 py-1 rounded-full hover:border-[#D96B43] cursor-pointer"
              >
                {q.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="px-4 py-2 bg-red-50 border-t border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'speech' ? (
            <div
              className="p-4 border-t flex flex-col items-center gap-3"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
            >
              {isListening ? (
                <div className="w-full flex items-center gap-2">
                  <button
                    type="button"
                    onClick={stopAndSend}
                    className="flex-1 min-h-[48px] px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 animate-pulse shadow-sm cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>{t('stopAndSend')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={cancelListening}
                    className="sp-subtle min-h-[48px] px-4 rounded-full text-xs font-bold cursor-pointer"
                  >
                    {t('cancel')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startListening}
                  disabled={isProcessing}
                  className="relative w-full min-h-[54px] px-5 rounded-full bg-[#D96B43] hover:bg-[#C25934] text-white font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-md transition-all disabled:opacity-60 cursor-pointer"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-4 ring-white/15">
                    <Mic className="w-4 h-4" />
                  </span>
                  <span className="truncate">{t('tapToSpeak')}</span>
                </button>
              )}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendTextMessage();
              }}
              className="p-3 border-t flex items-center gap-2"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={t('typePlaceholder')}
                className="flex-1 rounded-full border px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D96B43]/40 focus:border-[#D96B43]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)'
                }}
              />
              <button
                type="submit"
                disabled={isProcessing || !textInput.trim()}
                className="w-11 h-11 rounded-full bg-[#5B6EC7] hover:bg-indigo-600 text-white flex items-center justify-center shrink-0 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
