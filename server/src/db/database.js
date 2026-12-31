const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', '..', 'tryoutella.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'admin')) DEFAULT 'student',
      target_prodi TEXT DEFAULT 'Kedokteran - UI',
      target_score INTEGER DEFAULT 725,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subtests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      group_name TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      duration_minutes REAL NOT NULL,
      sort_order INTEGER NOT NULL,
      cheatsheet_title TEXT,
      cheatsheet_body TEXT
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      total_questions INTEGER NOT NULL DEFAULT 160,
      duration_minutes INTEGER NOT NULL DEFAULT 195,
      badge TEXT DEFAULT 'Siap Dikerjakan',
      sort_order INTEGER NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_id INTEGER NOT NULL,
      subtest_code TEXT NOT NULL,
      topic TEXT DEFAULT 'Umum',
      difficulty TEXT DEFAULT 'Sedang',
      question_text TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      option_e TEXT NOT NULL,
      correct_option TEXT NOT NULL CHECK(correct_option IN ('A','B','C','D','E')),
      explanation TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      package_id INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('in_progress', 'submitted')) DEFAULT 'in_progress',
      irt_score REAL,
      lip_saintek REAL,
      lip_soshum REAL,
      correct_count INTEGER DEFAULT 0,
      total_answered INTEGER DEFAULT 0,
      subtest_scores_json TEXT DEFAULT '{}',
      started_at TEXT DEFAULT (datetime('now')),
      submitted_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attempt_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      selected_option TEXT CHECK(selected_option IN ('A','B','C','D','E')),
      is_flagged INTEGER DEFAULT 0,
      UNIQUE(attempt_id, question_id),
      FOREIGN KEY (attempt_id) REFERENCES attempts(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );
  `);
}

initSchema();

module.exports = db;
