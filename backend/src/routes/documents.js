import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { all, get, run } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzeDocument } from '../services/geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf'
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP images or PDF files are supported.'));
    }
  }
});

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const docs = await all(
      'SELECT * FROM uploaded_documents WHERE user_id = ? ORDER BY uploaded_at DESC',
      [req.user.id]
    );
    res.json({ documents: docs });
  } catch (err) {
    console.error('List documents error:', err);
    res.status(500).json({ error: 'Failed to load documents.' });
  }
});

router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a document file (JPG, PNG, or PDF).' });
    }

    const docType = (req.body.docType || 'Income Certificate').trim();
    const fileBuffer = fs.readFileSync(req.file.path);

    const analysis = await analyzeDocument({
      fileBuffer,
      mimeType: req.file.mimetype,
      fileName: req.file.originalname,
      docType
    });

    const result = await run(
      `INSERT INTO uploaded_documents (user_id, doc_type, file_name, ai_summary, eligibility_notes)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.user.id,
        docType,
        req.file.originalname,
        analysis.aiSummary,
        analysis.eligibilityNotes
      ]
    );

    const savedDoc = await get('SELECT * FROM uploaded_documents WHERE id = ?', [result.lastID]);
    res.status(201).json({
      document: savedDoc,
      isFallback: analysis.isFallback
    });
  } catch (err) {
    console.error('Document upload error:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze and store document.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const docId = Number(req.params.id);
    if (!Number.isInteger(docId)) {
      return res.status(400).json({ error: 'Invalid document ID' });
    }

    const result = await run(
      'DELETE FROM uploaded_documents WHERE id = ? AND user_id = ?',
      [docId, req.user.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ message: 'Document deleted', id: docId });
  } catch (err) {
    console.error('Delete document error:', err);
    res.status(500).json({ error: 'Failed to delete document.' });
  }
});

export default router;
