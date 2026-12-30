import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'sahaypath.db');

const sqliteVerbose = sqlite3.verbose();
const db = new sqliteVerbose.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err.message);
  } else {
    console.log(`Connected to SQLite database at ${dbPath}`);
  }
});

export function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

export function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

export function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

export async function initDatabase() {
  await run('PRAGMA foreign_keys = ON;');

  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      state TEXT DEFAULT 'Andhra Pradesh',
      role TEXT DEFAULT 'Student',
      income_bracket TEXT DEFAULT 'Below ₹2.5 Lakhs',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS saved_schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      scheme_name TEXT NOT NULL,
      level TEXT NOT NULL,
      ministry TEXT NOT NULL,
      benefit_amount TEXT NOT NULL,
      why_you_qualify TEXT NOT NULL,
      required_documents TEXT NOT NULL,
      official_url TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS uploaded_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      doc_type TEXT NOT NULL,
      file_name TEXT NOT NULL,
      ai_summary TEXT NOT NULL,
      eligibility_notes TEXT NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      sender TEXT NOT NULL CHECK(sender IN ('user', 'ai')),
      message TEXT NOT NULL,
      language_code TEXT DEFAULT 'en-IN',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Seed 1-click Demo Citizen Account
  const demoEmail = 'demo@sahaypath.in';
  const existingDemo = await get('SELECT id FROM users WHERE email = ?', [demoEmail]);

  if (!existingDemo) {
    const passwordHash = await bcrypt.hash('Demo@123', 10);
    const result = await run(
      `INSERT INTO users (name, email, password_hash, state, role, income_bracket)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Ramesh Kumar (Demo Citizen)',
        demoEmail,
        passwordHash,
        'Andhra Pradesh',
        'Student',
        'Below ₹2.5 Lakhs'
      ]
    );

    // Seed one sample saved scheme for demo user so /saved looks welcoming
    await run(
      `INSERT INTO saved_schemes (user_id, scheme_name, level, ministry, benefit_amount, why_you_qualify, required_documents, official_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        result.lastID,
        'Post-Matric Scholarship for SC/ST/OBC/EBC Students (NSP)',
        'Central Govt',
        'Ministry of Social Justice & Empowerment',
        'Up to ₹20,000/year + Full Tuition Reimbursement',
        'Matches your profile as an Undergraduate student from Andhra Pradesh with family income below ₹2.5 Lakhs.',
        JSON.stringify([
          'Aadhaar Card',
          'Income Certificate (Below ₹2.5 Lakhs)',
          'Caste / Community Certificate',
          'Bonafide Student Certificate',
          'Bank Passbook seeded with Aadhaar'
        ]),
        'https://scholarships.gov.in/'
      ]
    );

    console.log('Seeded Demo Citizen Account: demo@sahaypath.in / Demo@123');
  }
}

export default db;
