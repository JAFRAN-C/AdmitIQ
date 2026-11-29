const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, '../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'admitiq.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening SQLite database:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Initialize Schema
function initSchema() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // 1. Users
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE,
          target_exam TEXT DEFAULT 'Medical Admission',
          target_college TEXT DEFAULT 'Dhaka Medical College (DMC)',
          hsc_batch TEXT DEFAULT 'HSC 2026',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Backfill profile columns for databases created by an older prototype.
      db.run(`ALTER TABLE users ADD COLUMN target_college TEXT DEFAULT 'Dhaka Medical College (DMC)'`, () => {});
      db.run(`ALTER TABLE users ADD COLUMN hsc_batch TEXT DEFAULT 'HSC 2026'`, () => {});

      // 2. Chapters (HSC Biology 1st & 2nd Paper)
      db.run(`
        CREATE TABLE IF NOT EXISTS chapters (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          paper TEXT NOT NULL, /* '1st_paper' or '2nd_paper' */
          chapter_no INTEGER NOT NULL,
          name_bn TEXT NOT NULL,
          name_en TEXT NOT NULL,
          total_mcqs INTEGER DEFAULT 0
        )
      `);

      // 3. Questions
      db.run(`
        CREATE TABLE IF NOT EXISTS questions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          chapter_id INTEGER NOT NULL,
          topic_bn TEXT NOT NULL,
          topic_en TEXT,
          text_bn TEXT NOT NULL,
          options_json TEXT NOT NULL, /* ["optA", "optB", "optC", "optD"] */
          correct_index INTEGER NOT NULL,
          explanation_bn TEXT,
          trap_hint_bn TEXT,
          FOREIGN KEY (chapter_id) REFERENCES chapters(id)
        )
      `);

      // 4. Exam Sessions
      db.run(`
        CREATE TABLE IF NOT EXISTS exam_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER DEFAULT 1,
          chapter_id INTEGER,
          total_questions INTEGER NOT NULL,
          score INTEGER NOT NULL,
          accuracy REAL NOT NULL,
          avg_time REAL NOT NULL,
          dominant_pattern INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (chapter_id) REFERENCES chapters(id)
        )
      `);

      // 5. Telemetry Logs (7-Pattern Behavioral Telemetry)
      db.run(`
        CREATE TABLE IF NOT EXISTS telemetry_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id INTEGER NOT NULL,
          question_id INTEGER NOT NULL,
          time_taken REAL NOT NULL,
          switch_count INTEGER DEFAULT 0,
          click_path_json TEXT, /* ["A", "C", "B"] */
          was_skipped INTEGER DEFAULT 0,
          answered_at_end INTEGER DEFAULT 0,
          is_correct INTEGER NOT NULL,
          pattern_type INTEGER NOT NULL, /* 1 to 7 */
          first_choice TEXT,
          final_choice TEXT,
          FOREIGN KEY (session_id) REFERENCES exam_sessions(id),
          FOREIGN KEY (question_id) REFERENCES questions(id)
        )
      `);

      // 6. Dynamic Living Study Notes (Item-level)
      db.run(`
        CREATE TABLE IF NOT EXISTS study_notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER DEFAULT 1,
          session_id INTEGER,
          chapter_id INTEGER,
          topic_name TEXT NOT NULL,
          pattern_type INTEGER NOT NULL,
          confused_options_json TEXT, /* ["tRNA", "mRNA"] */
          note_content_json TEXT NOT NULL,
          version INTEGER DEFAULT 1,
          exams_count INTEGER DEFAULT 1,
          mastery_percent REAL DEFAULT 40.0,
          is_resolved INTEGER DEFAULT 0,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (session_id) REFERENCES exam_sessions(id),
          FOREIGN KEY (chapter_id) REFERENCES chapters(id)
        )
      `);

      // 7. Unified Chapter-Wise Living Study Documents (Multi-Exam Cognitive Tracker)
      db.run(`
        CREATE TABLE IF NOT EXISTS chapter_living_notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER DEFAULT 1,
          chapter_id INTEGER UNIQUE,
          paper TEXT,
          chapter_no INTEGER,
          title_bn TEXT,
          version INTEGER DEFAULT 1,
          exams_count INTEGER DEFAULT 1,
          mastery_percent REAL DEFAULT 40.0,
          comparison_table_json TEXT,  /* [{ topic, option1, option2, keyDiff, isResolved, status }] */
          danger_traps_json TEXT,      /* [{ questionId, topic, stem, choice, correctChoice, trap, isRepeat, repeatCount }] */
          memory_tricks_json TEXT,     /* [{ topic, mnemonic, speedTrigger }] */
          uncharted_primers_json TEXT, /* [{ topic, primerText, keyFacts }] */
          mastered_concepts_json TEXT, /* [{ topic, resolvedFrom, speedSec }] */
          last_exam_session_id INTEGER,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (chapter_id) REFERENCES chapters(id)
      )
      `, (err) => {
        if (err) reject(err);
        else {
          db.run(`
            CREATE TABLE IF NOT EXISTS surprise_quiz_settings (
              user_id INTEGER PRIMARY KEY,
              enabled INTEGER NOT NULL DEFAULT 1,
              paused_until DATETIME,
              quiet_start TEXT NOT NULL DEFAULT '22:00',
              quiet_end TEXT NOT NULL DEFAULT '07:00',
              updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id)
            )
          `);
          db.run(`
            CREATE TABLE IF NOT EXISTS surprise_quizzes (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER NOT NULL DEFAULT 1,
              week_key TEXT NOT NULL,
              sequence_no INTEGER NOT NULL,
              planned_for DATETIME NOT NULL,
              available_at DATETIME,
              status TEXT NOT NULL DEFAULT 'planned',
              reason TEXT,
              session_id INTEGER,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              delivered_at DATETIME,
              completed_at DATETIME,
              UNIQUE(user_id, week_key, sequence_no),
              FOREIGN KEY (user_id) REFERENCES users(id),
              FOREIGN KEY (session_id) REFERENCES exam_sessions(id)
            )
          `);
          db.run(`
            CREATE TABLE IF NOT EXISTS active_exam_locks (
              user_id INTEGER PRIMARY KEY,
              started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id)
            )
          `);
          db.run(`
            CREATE TABLE IF NOT EXISTS surprise_quiz_topic_state (
              user_id INTEGER NOT NULL,
              chapter_id INTEGER NOT NULL,
              poor_streak INTEGER NOT NULL DEFAULT 0,
              is_forgotten INTEGER NOT NULL DEFAULT 0,
              last_accuracy REAL,
              updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (user_id, chapter_id),
              FOREIGN KEY (user_id) REFERENCES users(id),
              FOREIGN KEY (chapter_id) REFERENCES chapters(id)
            )
          `, (tableErr) => tableErr ? reject(tableErr) : migrateQuestionColumns().then(resolve).catch(reject));
        }
      });
    });
  });
}

// Adds 'source' / 'reviewed' to questions so AI-generated questions can be kept
// separate from the original bank and only shown after review.
function migrateQuestionColumns() {
  const addColumn = (sql) => new Promise((res) => {
    db.run(sql, (err) => {
      if (err && !/duplicate column/i.test(err.message)) {
        console.warn('Question column migration warning:', err.message);
      }
      res();
    });
  });
  return addColumn(`ALTER TABLE questions ADD COLUMN source TEXT DEFAULT 'human'`)
    .then(() => addColumn(`ALTER TABLE questions ADD COLUMN reviewed INTEGER DEFAULT 1`));
}

module.exports = { db, initSchema };
