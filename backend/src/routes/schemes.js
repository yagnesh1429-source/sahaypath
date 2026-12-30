import express from 'express';
import { z } from 'zod';
import { all, get, run } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import {
  compareSchemes,
  decodeRejection,
  discoverSchemes,
  translateSchemes
} from '../services/geminiService.js';

const router = express.Router();

const discoverSchema = z.object({
  state: z.string().trim().min(2, 'State is required'),
  role: z.string().trim().min(2, 'Role is required'),
  education: z.string().trim().optional().default('Undergraduate (B.Tech / Degree)'),
  income: z.string().trim().min(2, 'Income bracket is required'),
  category: z.string().trim().optional().default('All / General'),
  goal: z.string().trim().optional().default('')
});

const translateSchema = z.object({
  researchSummary: z.string().optional().default(''),
  schemes: z.array(z.any()).min(1, 'Schemes list cannot be empty'),
  targetLanguage: z.enum([
    'en',
    'te',
    'hi',
    'ta',
    'kn',
    'English',
    'Telugu',
    'Hindi',
    'Tamil',
    'Kannada'
  ])
});

const LANG_NAME_MAP = {
  en: 'English',
  te: 'Telugu',
  hi: 'Hindi',
  ta: 'Tamil',
  kn: 'Kannada',
  English: 'English',
  Telugu: 'Telugu',
  Hindi: 'Hindi',
  Tamil: 'Tamil',
  Kannada: 'Kannada'
};

const decodeRejectionSchema = z.object({
  rejectionText: z.string().trim().min(5, 'Please paste the rejection SMS or notice text')
});

const compareSchema = z.object({
  schemeA: z.object({
    name: z.string(),
    level: z.string().optional(),
    ministry: z.string().optional(),
    benefitAmount: z.string().optional(),
    requiredDocuments: z.array(z.string()).optional()
  }),
  schemeB: z.object({
    name: z.string(),
    level: z.string().optional(),
    ministry: z.string().optional(),
    benefitAmount: z.string().optional(),
    requiredDocuments: z.array(z.string()).optional()
  })
});

const saveSchemeSchema = z.object({
  scheme_name: z.string().trim().min(2),
  level: z.string().trim().default('Central Govt'),
  ministry: z.string().trim().default('Government of India'),
  benefit_amount: z.string().trim().default('See official portal'),
  why_you_qualify: z.string().trim().default(''),
  required_documents: z.union([z.array(z.string()), z.string()]).default([]),
  official_url: z.string().trim().default('https://www.myscheme.gov.in/')
});

router.post('/discover', async (req, res) => {
  try {
    const parsed = discoverSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid discovery filters'
      });
    }

    const result = await discoverSchemes(parsed.data);
    res.json(result);
  } catch (err) {
    console.error('Discover error:', err);
    res.status(502).json({ error: err.message || 'Failed to discover schemes from Gemini AI.' });
  }
});

router.post('/translate', async (req, res) => {
  try {
    const parsed = translateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid translation payload'
      });
    }

    const { schemes, researchSummary, targetLanguage } = parsed.data;
    const normalizedLang = LANG_NAME_MAP[targetLanguage] || 'English';
    const translated = await translateSchemes(schemes, researchSummary, normalizedLang);
    res.json(translated);
  } catch (err) {
    console.error('Translate error:', err);
    res.status(502).json({ error: err.message || 'Translation failed.' });
  }
});

router.post('/decode-rejection', async (req, res) => {
  try {
    const parsed = decodeRejectionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid rejection text'
      });
    }

    const decoded = await decodeRejection(parsed.data.rejectionText);
    res.json(decoded);
  } catch (err) {
    console.error('Decode rejection error:', err);
    res.status(502).json({ error: err.message || 'Could not decode rejection notice.' });
  }
});

router.post('/compare', async (req, res) => {
  try {
    const parsed = compareSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Please select two valid schemes to compare'
      });
    }

    const comparison = await compareSchemes(parsed.data.schemeA, parsed.data.schemeB);
    res.json(comparison);
  } catch (err) {
    console.error('Compare error:', err);
    res.status(502).json({ error: err.message || 'Could not compare schemes.' });
  }
});

router.get('/saved', requireAuth, async (req, res) => {
  try {
    const rows = await all(
      'SELECT * FROM saved_schemes WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    const formatted = rows.map((row) => {
      let docs = [];
      try {
        docs = JSON.parse(row.required_documents);
      } catch {
        docs = row.required_documents ? [row.required_documents] : [];
      }
      return {
        ...row,
        required_documents: docs
      };
    });

    res.json({ schemes: formatted });
  } catch (err) {
    console.error('Get saved schemes error:', err);
    res.status(500).json({ error: 'Failed to load saved schemes.' });
  }
});

router.post('/saved', requireAuth, async (req, res) => {
  try {
    const parsed = saveSchemeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid scheme details'
      });
    }

    const data = parsed.data;
    const docsString = Array.isArray(data.required_documents)
      ? JSON.stringify(data.required_documents)
      : data.required_documents;

    const existing = await get(
      'SELECT id FROM saved_schemes WHERE user_id = ? AND scheme_name = ?',
      [req.user.id, data.scheme_name]
    );

    if (existing) {
      return res.status(200).json({
        message: 'Scheme is already saved in your list.',
        id: existing.id,
        alreadySaved: true
      });
    }

    const result = await run(
      `INSERT INTO saved_schemes
       (user_id, scheme_name, level, ministry, benefit_amount, why_you_qualify, required_documents, official_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        data.scheme_name,
        data.level,
        data.ministry,
        data.benefit_amount,
        data.why_you_qualify,
        docsString,
        data.official_url
      ]
    );

    const created = await get('SELECT * FROM saved_schemes WHERE id = ?', [result.lastID]);
    res.status(201).json({
      message: 'Scheme saved!',
      scheme: {
        ...created,
        required_documents: JSON.parse(created.required_documents || '[]')
      }
    });
  } catch (err) {
    console.error('Save scheme error:', err);
    res.status(500).json({ error: 'Failed to save scheme.' });
  }
});

router.delete('/saved/:id', requireAuth, async (req, res) => {
  try {
    const schemeId = Number(req.params.id);
    if (!Number.isInteger(schemeId)) {
      return res.status(400).json({ error: 'Invalid saved scheme ID' });
    }

    const result = await run(
      'DELETE FROM saved_schemes WHERE id = ? AND user_id = ?',
      [schemeId, req.user.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Saved scheme not found' });
    }

    res.json({ message: 'Removed from saved schemes', id: schemeId });
  } catch (err) {
    console.error('Delete saved scheme error:', err);
    res.status(500).json({ error: 'Failed to remove saved scheme.' });
  }
});

export default router;
