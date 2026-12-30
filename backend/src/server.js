import './env.js';
import express from 'express';
import cors from 'cors';
import { initDatabase } from './db/database.js';
import authRoutes from './routes/auth.js';
import schemesRoutes from './routes/schemes.js';
import documentsRoutes from './routes/documents.js';
import assistantRoutes from './routes/assistant.js';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  res.json({
    ok: true,
    service: 'SahayPath Backend',
    aiConfigured: Boolean(key && key.trim() !== '' && key.trim() !== 'your_gemini_api_key_here')
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/schemes', schemesRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/assistant', assistantRoutes);

// Global error handler (including multer errors)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 400).json({
    error: err.message || 'An unexpected server error occurred.'
  });
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SahayPath Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
