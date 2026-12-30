import express from 'express';
import multer from 'multer';
import * as googleTTS from 'google-tts-api';
import { all, run } from '../db/database.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { processVoiceAgent } from '../services/geminiService.js';

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }
});

const router = express.Router();

const SUPPORTED_TTS_LANGS = new Set(['en', 'te', 'hi', 'ta', 'kn', 'mr', 'bn', 'ml', 'gu', 'pa']);

function normalizeTtsLang(inputLang = 'en-IN') {
  const lower = String(inputLang).toLowerCase().trim();
  const prefix = lower.split('-')[0];
  if (lower.includes('telugu')) return 'te';
  if (lower.includes('hindi')) return 'hi';
  if (lower.includes('tamil')) return 'ta';
  if (lower.includes('kannada')) return 'kn';
  if (SUPPORTED_TTS_LANGS.has(prefix)) return prefix;
  return 'en';
}

function stripMarkdownForSpeech(text = '') {
  return String(text)
    .replace(/[*#_`~>]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

router.post('/voice-agent', optionalAuth, memoryUpload.single('audio'), async (req, res) => {
  try {
    const audioFile = req.file;
    const textInput = req.body?.text ? String(req.body.text).trim() : '';
    const preferredLanguage = req.body?.preferredLanguage ? String(req.body.preferredLanguage).trim() : '';

    if (!audioFile && !textInput) {
      return res.status(400).json({ error: 'Please provide either a voice recording or a text message.' });
    }

    const result = await processVoiceAgent({
      audioBuffer: audioFile ? audioFile.buffer : null,
      mimeType: audioFile ? audioFile.mimetype : null,
      text: textInput,
      preferredLanguage
    });

    if (req.user && req.user.id) {
      await run(
        `INSERT INTO chat_messages (user_id, sender, message, language_code) VALUES (?, 'user', ?, ?)`,
        [req.user.id, result.transcript, result.detectedLanguageCode]
      );
      await run(
        `INSERT INTO chat_messages (user_id, sender, message, language_code) VALUES (?, 'ai', ?, ?)`,
        [req.user.id, result.spokenReply, result.detectedLanguageCode]
      );
    }

    res.json(result);
  } catch (err) {
    console.error('Voice agent error:', err);
    res.status(502).json({ error: err.message || 'Voice assistant could not process your request.' });
  }
});

/**
 * Universal Speech-Out TTS endpoint for Indian languages (te, hi, ta, kn, en, etc.)
 * Used automatically whenever browser speechSynthesis lacks a local regional voice.
 */
router.post('/speak', async (req, res) => {
  try {
    const rawText = req.body?.text ? String(req.body.text) : '';
    const cleanText = stripMarkdownForSpeech(rawText);
    if (!cleanText) {
      return res.status(400).json({ error: 'Text is required for speech synthesis.' });
    }

    const ttsLang = normalizeTtsLang(req.body?.lang || 'en-IN');

    // Keep text safely bounded for fast synthesis
    const clippedText = cleanText.slice(0, 600);
    const segments = await googleTTS.getAllAudioBase64(clippedText, {
      lang: ttsLang,
      slow: false,
      host: 'https://translate.google.com',
      timeout: 15000
    });

    const combinedBuffer = Buffer.concat(
      segments.map((seg) => Buffer.from(seg.base64, 'base64'))
    );

    res.json({
      audioBase64: combinedBuffer.toString('base64'),
      mimeType: 'audio/mpeg',
      lang: ttsLang
    });
  } catch (err) {
    console.error('TTS speak error:', err);
    res.status(502).json({ error: err.message || 'Could not synthesize speech audio.' });
  }
});

router.get('/history', requireAuth, async (req, res) => {
  try {
    const messages = await all(
      'SELECT * FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT 50',
      [req.user.id]
    );
    res.json({ messages });
  } catch (err) {
    console.error('Chat history error:', err);
    res.status(500).json({ error: 'Failed to load chat history.' });
  }
});

export default router;
