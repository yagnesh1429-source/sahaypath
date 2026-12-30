import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const key = process.env.GEMINI_API_KEY;
const isConfigured = Boolean(
  key && key.trim() !== '' && key.trim() !== 'your_gemini_api_key_here'
);

console.log(
  `[SahayPath Env] GEMINI_API_KEY: ${isConfigured ? 'LOADED' : 'MISSING (placeholder or unset)'}`
);
