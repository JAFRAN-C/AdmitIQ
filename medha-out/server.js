const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');
require('dotenv').config();
const { db, initSchema } = require('./db/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('.')); // serves frontend

// Initialize Database on boot
initSchema().then(() => {
  console.log('AdmitIQ SQLite schema ready.');
}).catch(err => {
  console.error('Database initialization error:', err);
});

// Helper to format questions
function formatQuestions(rows) {
  return rows.map(r => ({
    id: r.id,
    chapterId: r.chapter_id,
    chapterName: r.chapter_name,
    paper: r.paper,
    topicBn: r.topic_bn,
    topicEn: r.topic_en,
    text: r.text_bn,
    options: JSON.parse(r.options_json),
    correct: r.correct_index,
    explanation: r.explanation_bn,
    trap: r.trap_hint_bn
  }));
}

// AI-generated questions (source != 'human') only appear in exams after review,
// unless AI_QUESTIONS_UNREVIEWED=1 is set (useful for testing).
const AI_OK = process.env.AI_QUESTIONS_UNREVIEWED === '1'
  ? '1=1'
  : "(q.source IS NULL OR q.source = 'human' OR q.reviewed = 1)";

// ─── HELPER: Qwen AI Calling Function ───────────────────────────
async function callQwen(prompt) {
  const qwenApiKey = process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY;
  if (qwenApiKey) {
    const baseUrl = process.env.QWEN_BASE_URL || 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1';
    const model = process.env.QWEN_MODEL || 'qwen-plus';
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${qwenApiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      })
    });
    if (!response.ok) {
      throw new Error(`Qwen API error: ${await response.text()}`);
    }
    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  }

  // Use Groq Qwen model (qwen/qwen3.8-27b) with robust fallback
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    throw new Error('Neither QWEN_API_KEY nor GROQ_API_KEY is configured in .env');
  }
  const groq = new Groq({ apiKey: groqKey });
  const model = process.env.MODEL || 'qwen/qwen3.8-27b';

  try {
    const completion = await groq.chat.completions.create({
      model,
      response_format: { type: 'json_object' },
      max_tokens: 950,
      temperature: 0.3,
      messages: [{ role: 'user', content: prompt }]
    });
    return completion.choices?.[0]?.message?.content || '';
  } catch (err) {
    console.warn(`Primary model (${model}) call failed, attempting fallback to openai/gpt-oss-20b:`, err.message);
    const fallbackCompletion = await groq.chat.completions.create({
      model: 'openai/gpt-oss-20b',
      response_format: { type: 'json_object' },
      max_tokens: 900,
      temperature: 0.3,
      messages: [{ role: 'user', content: prompt }]
    });
    return fallbackCompletion.choices?.[0]?.message?.content || '';
  }
}

const DEFAULT_USER_ID = 1;
const MAX_SURPRISE_QUIZZES_PER_WEEK = 2;

function getWeekKey(date = new Date()) {
  const d = new Date(date);
  const mondayOffset = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - mondayOffset);
  return d.toISOString().slice(0, 10);
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => db.get(sql, params, (err, row) => err ? reject(err) : resolve(row)));
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows || [])));
}

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => db.run(sql, params, function (err) {
    if (err) reject(err);
    else resolve({ lastID: this.lastID, changes: this.changes });
  }));
}

function timeToMinutes(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '');
  return match ? (Number(match[1]) * 60 + Number(match[2])) : null;
}

function isWithinQuietHours(now, start, end) {
  const startMinutes = timeToMinutes(start);
  const endMinutes = timeToMinutes(end);
  if (startMinutes === null || endMinutes === null || startMinutes === endMinutes) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  return startMinutes < endMinutes
    ? current >= startMinutes && current < endMinutes
    : current >= startMinutes || current < endMinutes;
}

async function ensureSurpriseSettings(userId = DEFAULT_USER_ID) {
  await dbRun(`INSERT OR IGNORE INTO surprise_quiz_settings (user_id) VALUES (?)`, [userId]);
  return dbGet(`SELECT * FROM surprise_quiz_settings WHERE user_id = ?`, [userId]);
}

async function clearStaleExamLock(userId = DEFAULT_USER_ID) {
  await dbRun(`DELETE FROM active_exam_locks WHERE user_id = ? AND datetime(started_at) < datetime('now', '-2 hours')`, [userId]);
  return dbGet(`SELECT * FROM active_exam_locks WHERE user_id = ?`, [userId]);
}

// ─── Notes LLM: hosted Qwen (default) or your own model server ───────────
// NOTES_BACKEND=local sends the notes prompt to model_server /chat, which runs the
// base Qwen3-8B WITHOUT the MCQ adapter (the adapter was trained only for MCQs).
async function callNotesLlm(prompt) {
  if ((process.env.NOTES_BACKEND || '').toLowerCase() !== 'local') {
    return callQwen(prompt);
  }
  const url = process.env.MODEL_SERVER_URL || 'http://127.0.0.1:8000';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), parseInt(process.env.NOTES_TIMEOUT_MS) || 180000);
  try {
    const r = await fetch(`${url}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        max_new_tokens: parseInt(process.env.NOTES_MAX_TOKENS) || 900,
        temperature: 0.3
      }),
      signal: ctrl.signal
    });
    if (!r.ok) throw new Error(`model server /chat responded ${r.status}`);
    const data = await r.json();
    return data.text || '';
  } finally {
    clearTimeout(timer);
  }
}

// ─── 1. AUTHENTICATION & STUDENT PROFILE API ─────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { name, email, target_college, target_exam, hsc_batch } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const studentName = name.trim();
  const studentEmail = email ? email.trim() : `${studentName.toLowerCase().replace(/\s+/g, '')}@admitiq.edu.bd`;
  const targetCol = target_college || 'Dhaka Medical College (DMC)';
  const targetEx = target_exam || 'Medical Admission Test 2026';
  const batch = hsc_batch || 'HSC 2026';

  db.get(`SELECT * FROM users WHERE id = 1 OR email = ?`, [studentEmail], (err, existing) => {
    if (existing) {
      db.run(`
        UPDATE users
        SET name = ?, email = ?, target_exam = ?, target_college = ?, hsc_batch = ?
        WHERE id = ?
      `, [studentName, studentEmail, targetEx, targetCol, batch, existing.id], function (uErr) {
        if (uErr) return res.status(500).json({ error: uErr.message });
        res.json({
          success: true,
          user: {
            id: existing.id,
            name: studentName,
            email: studentEmail,
            target_exam: targetEx,
            target_college: targetCol,
            hsc_batch: batch
          }
        });
      });
    } else {
      db.run(`
        INSERT INTO users (name, email, target_exam, target_college, hsc_batch)
        VALUES (?, ?, ?, ?, ?)
      `, [studentName, studentEmail, targetEx, targetCol, batch], function (iErr) {
        if (iErr) return res.status(500).json({ error: iErr.message });
        res.json({
          success: true,
          user: {
            id: this.lastID,
            name: studentName,
            email: studentEmail,
            target_exam: targetEx,
            target_college: targetCol,
            hsc_batch: batch
          }
        });
      });
    }
  });
});

app.get('/api/auth/me', (req, res) => {
  db.get(`SELECT id, name, email, target_exam, target_college, hsc_batch FROM users WHERE id = 1`, (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      user: user || {
        id: 1,
        name: 'Sreya',
        email: 'sreya@admitiq.edu.bd',
        target_exam: 'Medical Admission Test 2026',
        target_college: 'Dhaka Medical College (DMC)',
        hsc_batch: 'HSC 2026'
      }
    });
  });
});

app.get('/api/profile', (req, res) => {
  db.get(`SELECT id, name, email, target_exam, target_college, hsc_batch FROM users WHERE id = 1`, (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    const currentUser = user || {
      id: 1,
      name: 'Sreya',
      email: 'sreya@admitiq.edu.bd',
      target_exam: 'Medical Admission Test 2026',
      target_college: 'Dhaka Medical College (DMC)',
      hsc_batch: 'HSC 2026'
    };

    // Aggregate statistics across all exam sessions
    db.get(`
      SELECT 
        COUNT(id) as total_exams,
        COALESCE(SUM(total_questions), 0) as total_questions,
        COALESCE(SUM(score), 0) as total_score,
        COALESCE(AVG(accuracy), 0) as avg_accuracy,
        COALESCE(AVG(avg_time), 0) as avg_speed,
        COUNT(DISTINCT chapter_id) as chapters_tested
      FROM exam_sessions
      WHERE user_id = 1
    `, (sErr, stats) => {
      // Fetch full past exams history with chapter names
      db.all(`
        SELECT e.id as session_id, e.chapter_id, e.total_questions, e.score, e.accuracy, e.avg_time,
               e.dominant_pattern, e.created_at,
               c.name_bn as chapter_name, c.paper, c.chapter_no
        FROM exam_sessions e
        LEFT JOIN chapters c ON e.chapter_id = c.id
        WHERE e.user_id = 1
        ORDER BY e.id DESC
      `, (hErr, historyRows) => {
        // Fetch chapter-wise living notes progress
        db.all(`
          SELECT c.id as chapter_id, c.paper, c.chapter_no, c.name_bn as chapter_name,
                 ln.id as note_id, ln.version, ln.exams_count, ln.mastery_percent, ln.updated_at
          FROM chapters c
          LEFT JOIN chapter_living_notes ln ON c.id = ln.chapter_id
          ORDER BY c.paper, c.chapter_no
        `, (pErr, progressRows) => {
          const totalExams = stats?.total_exams || 0;
          const totalQ = stats?.total_questions || 0;
          const totalScore = stats?.total_score || 0;
          const overallAccuracy = totalQ > 0 ? parseFloat(((totalScore / totalQ) * 100).toFixed(1)) : 0;
          const avgSpeed = stats?.avg_speed ? parseFloat(stats.avg_speed.toFixed(1)) : 0;

          res.json({
            user: currentUser,
            stats: {
              totalExams,
              totalQuestions: totalQ,
              totalScore,
              overallAccuracy,
              avgSpeed,
              chaptersTested: stats?.chapters_tested || 0
            },
            history: historyRows || [],
            chapterProgress: progressRows || []
          });
        });
      });
    });
  });
});

app.post('/api/profile', (req, res) => {
  const { name, target_exam, target_college, hsc_batch } = req.body;
  db.run(
    `UPDATE users SET name = COALESCE(?, name), target_exam = COALESCE(?, target_exam), target_college = COALESCE(?, target_college), hsc_batch = COALESCE(?, hsc_batch) WHERE id = 1`,
    [name, target_exam, target_college, hsc_batch],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, name, target_exam, target_college, hsc_batch });
    }
  );
});

// ─── 2. CHAPTERS API (HSC Biology 1st & 2nd Paper) ───────────────
app.get('/api/chapters', (req, res) => {
  db.all(`SELECT id, paper, chapter_no, name_bn, name_en, total_mcqs FROM chapters ORDER BY paper, chapter_no`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const botany = rows.filter(r => r.paper === '1st_paper');
    const zoology = rows.filter(r => r.paper === '2nd_paper');

    res.json({
      chapters: {
        botany,
        zoology
      },
      all: rows
    });
  });
});

// ─── 2.2 ADAPTIVE SURPRISE QUIZ ──────────────────────────────────
// Use only chapters the student has already practiced. Historically wrong,
// skipped/returned, slow, and switched questions rank ahead of other questions.
app.get('/api/surprise-quiz/plan', async (req, res) => {
  db.get(`
    SELECT
      COUNT(DISTINCT e.id) AS exams,
      COUNT(t.id) AS attempts,
      COALESCE(SUM(CASE WHEN t.is_correct = 1 THEN 1 ELSE 0 END), 0) AS correct,
      COALESCE(SUM(CASE WHEN t.is_correct = 0 THEN 1 ELSE 0 END), 0) AS wrong,
      COALESCE(SUM(CASE WHEN t.switch_count > 0 THEN 1 ELSE 0 END), 0) AS switched,
      COALESCE(SUM(CASE WHEN t.was_skipped = 1 OR t.answered_at_end = 1 THEN 1 ELSE 0 END), 0) AS skipped_or_returned,
      COALESCE(SUM(CASE WHEN t.time_taken > 6 THEN 1 ELSE 0 END), 0) AS slow,
      COUNT(DISTINCT q.chapter_id) AS chapters_covered,
      COALESCE(AVG(t.time_taken), 0) AS avg_time,
      (SELECT AVG(recent.accuracy) FROM (SELECT accuracy FROM exam_sessions WHERE user_id = 1 ORDER BY id DESC LIMIT 3) recent) AS recent_accuracy,
      (SELECT AVG(previous.accuracy) FROM (SELECT accuracy FROM exam_sessions WHERE user_id = 1 ORDER BY id DESC LIMIT 3 OFFSET 3) previous) AS previous_accuracy,
      (SELECT AVG(recent.avg_time) FROM (SELECT avg_time FROM exam_sessions WHERE user_id = 1 ORDER BY id DESC LIMIT 3) recent) AS recent_avg_time,
      (SELECT AVG(previous.avg_time) FROM (SELECT avg_time FROM exam_sessions WHERE user_id = 1 ORDER BY id DESC LIMIT 3 OFFSET 3) previous) AS previous_avg_time
    FROM telemetry_logs t
    JOIN exam_sessions e ON e.id = t.session_id
    JOIN questions q ON q.id = t.question_id
    WHERE e.user_id = 1
  `, async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    const attempts = row?.attempts || 0;
    if (!attempts) {
      return res.json({
        quizCount: 0,
        reason: 'Complete an exam first so AdmitIQ can read the student DNA.',
        nextDelaySeconds: 0,
        metrics: { attempts: 0, chaptersCovered: 0 }
      });
    }

    const metrics = {
      exams: row.exams || 0,
      attempts,
      accuracy: parseFloat(((row.correct / attempts) * 100).toFixed(1)),
      wrongRate: parseFloat(((row.wrong / attempts) * 100).toFixed(1)),
      switchedRate: parseFloat(((row.switched / attempts) * 100).toFixed(1)),
      hesitationRate: parseFloat(((row.skipped_or_returned / attempts) * 100).toFixed(1)),
      slowRate: parseFloat(((row.slow / attempts) * 100).toFixed(1)),
      chaptersCovered: row.chapters_covered || 0,
      avgTime: parseFloat(Number(row.avg_time || 0).toFixed(1)),
      recentAccuracy: row.recent_accuracy === null ? null : parseFloat(Number(row.recent_accuracy).toFixed(1)),
      previousAccuracy: row.previous_accuracy === null ? null : parseFloat(Number(row.previous_accuracy).toFixed(1)),
      improvement: row.recent_accuracy !== null && row.previous_accuracy !== null
        ? parseFloat((Number(row.recent_accuracy) - Number(row.previous_accuracy)).toFixed(1))
        : 0,
      recentAvgTime: row.recent_avg_time === null ? null : parseFloat(Number(row.recent_avg_time).toFixed(1)),
      previousAvgTime: row.previous_avg_time === null ? null : parseFloat(Number(row.previous_avg_time).toFixed(1))
    };

    // The AI decides the weekly dose from the DNA summary, not from raw answers.
    // The bounded fallback keeps the product usable if no model key is configured.
    let fallbackCount = 1;
    if (metrics.improvement <= -10 || metrics.accuracy < 55 || metrics.wrongRate >= 45 || metrics.hesitationRate >= 35 || metrics.switchedRate >= 35) fallbackCount = 2;
    else if (metrics.improvement < 8 || metrics.accuracy < 85 || metrics.hesitationRate >= 20 || metrics.switchedRate >= 20 || metrics.slowRate >= 40) fallbackCount = 2;
    const fallbackDelay = fallbackCount >= 3 ? 45 : fallbackCount === 2 ? 60 : 90;

    const prompt = `You are AdmitIQ's adaptive study coach. Decide the number of Surprise Quizzes this student should receive this week (Monday to Sunday).
    Return ONLY valid JSON: {"quizCount":1-2,"nextDelaySeconds":30-90,"reason":"short Bangla explanation"}.
    Rules: decide the weekly number from recent DNA, improvement or decline, accuracy, hesitation, switching, speed, and repeated difficulty. Improving students should receive fewer quizzes; declining or repeatedly weak students may receive more. Never exceed 2 in one week and never choose 0 when the student has exam history.
Student DNA/progress summary: ${JSON.stringify(metrics)}`;
    try {
      const raw = await callQwen(prompt);
      const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const aiPlan = JSON.parse(cleaned);
      const quizCount = Math.max(1, Math.min(MAX_SURPRISE_QUIZZES_PER_WEEK, parseInt(aiPlan.quizCount, 10) || fallbackCount));
      const nextDelaySeconds = Math.max(30, Math.min(90, parseInt(aiPlan.nextDelaySeconds, 10) || fallbackDelay));
      return res.json({ quizCount, nextDelaySeconds, reason: aiPlan.reason || 'আপনার DNA রিপোর্ট অনুযায়ী এই সপ্তাহের রিভিশন ডোজ নির্ধারিত হয়েছে।', metrics, decidedBy: 'ai', quotaPeriod: 'week' });
    } catch (aiError) {
      console.warn('Surprise Quiz AI planning fallback:', aiError.message);
      return res.json({
        quizCount: fallbackCount,
        nextDelaySeconds: fallbackDelay,
        reason: 'আপনার DNA রিপোর্টে যে জায়গাগুলোতে ভুল, দ্বিধা বা অপশন-বদল বেশি—সেগুলোর জন্য এই সপ্তাহের রিভিশন ডোজ নির্ধারিত হয়েছে।',
        metrics,
        decidedBy: 'fallback',
        quotaPeriod: 'week'
      });
    }
  });
});

app.get('/api/surprise-quiz/settings', async (req, res) => {
  try {
    const settings = await ensureSurpriseSettings();
    res.json({
      enabled: settings.enabled === 1,
      pausedUntil: settings.paused_until,
      quietStart: settings.quiet_start,
      quietEnd: settings.quiet_end
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/surprise-quiz/settings', async (req, res) => {
  const { enabled, pausedUntil, quietStart, quietEnd } = req.body || {};
  if (timeToMinutes(quietStart || '22:00') === null || timeToMinutes(quietEnd || '07:00') === null) {
    return res.status(400).json({ error: 'Quiet hours must use HH:MM format.' });
  }
  try {
    await ensureSurpriseSettings();
    await dbRun(`
      UPDATE surprise_quiz_settings
      SET enabled = ?, paused_until = ?, quiet_start = ?, quiet_end = ?, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `, [enabled === false ? 0 : 1, pausedUntil || null, quietStart || '22:00', quietEnd || '07:00', DEFAULT_USER_ID]);
    res.json({ success: true, ...(await ensureSurpriseSettings()) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/exams/active', async (req, res) => {
  try {
    await dbRun(`INSERT OR REPLACE INTO active_exam_locks (user_id, started_at) VALUES (?, CURRENT_TIMESTAMP)`, [DEFAULT_USER_ID]);
    res.json({ active: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/exams/active', async (req, res) => {
  try {
    await dbRun(`DELETE FROM active_exam_locks WHERE user_id = ?`, [DEFAULT_USER_ID]);
    res.json({ active: false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/surprise-quiz/schedule', async (req, res) => {
  const requestedCount = Math.max(0, Math.min(MAX_SURPRISE_QUIZZES_PER_WEEK, parseInt(req.body?.quizCount, 10) || 0));
  const weekKey = getWeekKey();
  try {
    const settings = await ensureSurpriseSettings();
    const now = new Date();
    const paused = settings.paused_until && new Date(settings.paused_until) > now;
    if (settings.enabled !== 1 || paused || requestedCount === 0) {
      return res.json({ scheduled: 0, disabled: settings.enabled !== 1, paused: Boolean(paused), weekKey });
    }
    const existing = await dbAll(`SELECT sequence_no FROM surprise_quizzes WHERE user_id = ? AND week_key = ?`, [DEFAULT_USER_ID, weekKey]);
    const existingNumbers = new Set(existing.map(row => row.sequence_no));
    if (existingNumbers.size >= requestedCount) {
      return res.json({ scheduled: 0, weekKey, weeklyLimit: MAX_SURPRISE_QUIZZES_PER_WEEK, reason: 'The AI-planned weekly quota is already scheduled.' });
    }
    const lastQuiz = await dbGet(`
      SELECT planned_for, delivered_at, completed_at, status
      FROM surprise_quizzes
      WHERE user_id = ?
      ORDER BY datetime(COALESCE(completed_at, delivered_at, planned_for, created_at)) DESC
      LIMIT 1
    `, [DEFAULT_USER_ID]);
    const minimumNextTime = lastQuiz
      ? new Date(new Date(lastQuiz.completed_at || lastQuiz.delivered_at || lastQuiz.planned_for).getTime() + 24 * 60 * 60 * 1000)
      : new Date();
    if (lastQuiz && minimumNextTime.getTime() > Date.now()) {
      return res.json({
        scheduled: 0,
        weekKey,
        weeklyLimit: MAX_SURPRISE_QUIZZES_PER_WEEK,
        nextEligibleAt: minimumNextTime.toISOString(),
        reason: 'At least 24 hours must pass between Surprise Quizzes.'
      });
    }
    const firstDelaySeconds = 30 + Math.floor(Math.random() * 60);
    const plannedFor = new Date(Math.max(Date.now() + firstDelaySeconds * 1000, minimumNextTime.getTime())).toISOString();
    const nextSequence = existingNumbers.size ? Math.max(...existingNumbers) + 1 : 1;
    await dbRun(`
      INSERT OR IGNORE INTO surprise_quizzes (user_id, week_key, sequence_no, planned_for, available_at, status, reason)
      VALUES (?, ?, ?, ?, ?, 'planned', ?)
    `, [DEFAULT_USER_ID, weekKey, nextSequence, plannedFor, plannedFor, req.body?.reason || 'AI-planned adaptive revision']);
    res.json({
      scheduled: 1,
      weekKey,
      weeklyLimit: MAX_SURPRISE_QUIZZES_PER_WEEK,
      nextEligibleAt: plannedFor,
      gapHours: 24
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/surprise-quiz/status', async (req, res) => {
  try {
    const settings = await ensureSurpriseSettings();
    const activeLock = await clearStaleExamLock();
    const now = new Date();
    const paused = settings.paused_until && new Date(settings.paused_until) > now;
    const quiet = isWithinQuietHours(now, settings.quiet_start, settings.quiet_end);
    const available = await dbGet(`
      SELECT * FROM surprise_quizzes
      WHERE user_id = ? AND week_key = ? AND status = 'planned' AND datetime(planned_for) <= datetime('now')
      ORDER BY sequence_no ASC LIMIT 1
    `, [DEFAULT_USER_ID, getWeekKey()]);
    const blocked = settings.enabled !== 1 || Boolean(paused) || quiet || Boolean(activeLock);
    if (available && !blocked) {
      await dbRun(`UPDATE surprise_quizzes SET status = 'available', delivered_at = CURRENT_TIMESTAMP WHERE id = ?`, [available.id]);
    }
    res.json({
      shouldOpen: Boolean(available && !blocked),
      quizId: available && !blocked ? available.id : null,
      settings: { enabled: settings.enabled === 1, pausedUntil: settings.paused_until, quietStart: settings.quiet_start, quietEnd: settings.quiet_end },
      blockedReason: settings.enabled !== 1 ? 'disabled' : paused ? 'paused' : quiet ? 'quiet-hours' : activeLock ? 'active-exam' : null,
      weeklyLimit: MAX_SURPRISE_QUIZZES_PER_WEEK
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/surprise-quiz/:id/complete', async (req, res) => {
  const quizId = Number(req.params.id);
  const sessionId = Number(req.body?.sessionId);
  if (!quizId || !sessionId) return res.status(400).json({ error: 'quizId and sessionId are required' });
  try {
    const quiz = await dbGet(`SELECT * FROM surprise_quizzes WHERE id = ? AND user_id = ?`, [quizId, DEFAULT_USER_ID]);
    if (!quiz) return res.status(404).json({ error: 'Surprise Quiz not found' });
    const chapterResults = await dbAll(`
      SELECT q.chapter_id, SUM(t.is_correct) AS correct_count, COUNT(*) AS total_count
      FROM telemetry_logs t JOIN questions q ON q.id = t.question_id
      WHERE t.session_id = ? GROUP BY q.chapter_id
    `, [sessionId]);
    for (const result of chapterResults) {
      const accuracy = result.total_count ? (result.correct_count / result.total_count) * 100 : 0;
      const state = await dbGet(`SELECT * FROM surprise_quiz_topic_state WHERE user_id = ? AND chapter_id = ?`, [DEFAULT_USER_ID, result.chapter_id]);
      const poorStreak = accuracy < 50 ? (state?.poor_streak || 0) + 1 : 0;
      await dbRun(`
        INSERT INTO surprise_quiz_topic_state (user_id, chapter_id, poor_streak, is_forgotten, last_accuracy)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(user_id, chapter_id) DO UPDATE SET poor_streak = excluded.poor_streak, is_forgotten = excluded.is_forgotten, last_accuracy = excluded.last_accuracy, updated_at = CURRENT_TIMESTAMP
      `, [DEFAULT_USER_ID, result.chapter_id, poorStreak, poorStreak >= 2 ? 1 : 0, accuracy]);
    }
    await dbRun(`UPDATE surprise_quizzes SET status = 'completed', session_id = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?`, [sessionId, quizId]);
    await dbRun(`DELETE FROM active_exam_locks WHERE user_id = ?`, [DEFAULT_USER_ID]);
    res.json({ success: true, repeatedPoorResultRequired: true, chapterResults });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/surprise-quiz', (req, res) => {
  const limit = 10;
  db.all(`
    WITH covered_chapters AS (
      SELECT DISTINCT q.chapter_id
      FROM telemetry_logs t
      JOIN exam_sessions e ON e.id = t.session_id
      JOIN questions q ON q.id = t.question_id
      WHERE e.user_id = 1
    ), behavior AS (
      SELECT
        t.question_id,
        MAX(CASE WHEN t.is_correct = 0 THEN 1 ELSE 0 END) AS was_wrong,
        MAX(COALESCE(t.switch_count, 0)) AS max_switches,
        MAX(COALESCE(t.was_skipped, 0)) AS was_skipped,
        MAX(COALESCE(t.answered_at_end, 0)) AS returned_after_skip,
        MAX(CASE WHEN t.time_taken > 6 THEN 1 ELSE 0 END) AS was_slow,
        COUNT(t.id) AS attempts
      FROM telemetry_logs t
      JOIN exam_sessions e ON e.id = t.session_id
      WHERE e.user_id = 1
      GROUP BY t.question_id
    )
    SELECT q.id, q.chapter_id, q.topic_bn, q.topic_en, q.text_bn, q.options_json,
           q.correct_index, q.explanation_bn, q.trap_hint_bn, c.name_bn AS chapter_name, c.paper,
           COALESCE(b.was_wrong, 0) AS was_wrong,
           COALESCE(b.max_switches, 0) AS max_switches,
           COALESCE(b.was_skipped, 0) AS was_skipped,
           COALESCE(b.returned_after_skip, 0) AS returned_after_skip,
           COALESCE(b.was_slow, 0) AS was_slow,
           COALESCE(b.attempts, 0) AS attempts
    FROM questions q
    JOIN chapters c ON q.chapter_id = c.id
    JOIN covered_chapters cc ON cc.chapter_id = q.chapter_id
    LEFT JOIN behavior b ON b.question_id = q.id
    WHERE ${AI_OK}
    ORDER BY (
      COALESCE(b.was_wrong, 0) * 100 +
      COALESCE(b.max_switches, 0) * 25 +
      COALESCE(b.was_skipped, 0) * 20 +
      COALESCE(b.returned_after_skip, 0) * 15 +
      COALESCE(b.was_slow, 0) * 10 +
      COALESCE(b.attempts, 0) * 2
    ) DESC, RANDOM()
    LIMIT ?
  `, [limit], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const questions = formatQuestions(rows || []).map((question, index) => {
      const row = rows[index];
      const signals = [];
      if (row.was_wrong) signals.push('আগে ভুল হয়েছিল');
      if (row.max_switches > 0) signals.push('অপশন বদলেছিলেন');
      if (row.was_skipped) signals.push('প্রশ্নটি এড়িয়ে গিয়েছিলেন');
      if (row.returned_after_skip) signals.push('পরে ফিরে উত্তর দিয়েছিলেন');
      if (row.was_slow) signals.push('উত্তর দিতে বেশি সময় লেগেছিল');
      return { ...question, adaptiveReason: signals.join(' · ') || 'আগে অনুশীলন করা অধ্যায়' };
    });
    res.json({
      questions,
      total: questions.length,
      coveredChapterCount: [...new Set((rows || []).map(row => row.chapter_id))].length,
      message: questions.length ? 'Adaptive surprise quiz ready' : 'Practice an exam first to unlock the adaptive quiz'
    });
  });
});

// ─── 2.5 CHAPTER-WISE COGNITIVE DNA API ───────────────────────────
app.get('/api/dna/chapters', (req, res) => {
  db.all(`
    SELECT c.id as chapter_id, c.paper, c.chapter_no, c.name_bn as chapter_name, c.total_mcqs,
           COUNT(DISTINCT e.id) as total_exams,
           COUNT(t.id) as total_questions,
           SUM(CASE WHEN t.is_correct = 1 THEN 1 ELSE 0 END) as correct_count,
           SUM(CASE WHEN t.pattern_type = 1 THEN 1 ELSE 0 END) as p1_count,
           SUM(CASE WHEN t.pattern_type = 2 THEN 1 ELSE 0 END) as p2_count,
           SUM(CASE WHEN t.pattern_type = 3 THEN 1 ELSE 0 END) as p3_count,
           SUM(CASE WHEN t.pattern_type = 4 THEN 1 ELSE 0 END) as p4_count,
           SUM(CASE WHEN t.pattern_type = 5 THEN 1 ELSE 0 END) as p5_count,
           SUM(CASE WHEN t.pattern_type = 6 THEN 1 ELSE 0 END) as p6_count,
           SUM(CASE WHEN t.pattern_type = 7 THEN 1 ELSE 0 END) as p7_count,
           SUM(CASE WHEN t.pattern_type = 0 THEN 1 ELSE 0 END) as p0_count,
           (SELECT COUNT(*) FROM study_notes sn WHERE sn.chapter_id = c.id) as notes_count,
           (SELECT AVG(sn.mastery_percent) FROM study_notes sn WHERE sn.chapter_id = c.id) as avg_mastery
    FROM chapters c
    LEFT JOIN questions q ON q.chapter_id = c.id
    LEFT JOIN telemetry_logs t ON t.question_id = q.id
    LEFT JOIN exam_sessions e ON t.session_id = e.id
    GROUP BY c.id
    ORDER BY c.paper, c.chapter_no
  `, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const chapterReports = rows.map(r => {
      const totalQ = r.total_questions || 0;
      const correctQ = r.correct_count || 0;
      const accuracy = totalQ > 0 ? parseFloat(((correctQ / totalQ) * 100).toFixed(1)) : 0;
      
      const patternCounts = {
        1: r.p1_count || 0,
        2: r.p2_count || 0,
        3: r.p3_count || 0,
        4: r.p4_count || 0,
        5: r.p5_count || 0,
        6: r.p6_count || 0,
        7: r.p7_count || 0,
        0: r.p0_count || 0
      };

      let dominantPattern = 0;
      let maxCount = 0;
      for (let p = 1; p <= 7; p++) {
        if (patternCounts[p] > maxCount) {
          maxCount = patternCounts[p];
          dominantPattern = p;
        }
      }
      if (maxCount === 0 && patternCounts[0] > 0) dominantPattern = 0;

      const mastery = r.avg_mastery !== null && r.avg_mastery !== undefined 
        ? parseFloat(r.avg_mastery.toFixed(1)) 
        : (totalQ > 0 ? accuracy : 0);

      return {
        chapterId: r.chapter_id,
        paper: r.paper,
        chapterNo: r.chapter_no,
        chapterName: r.chapter_name,
        totalMcqs: r.total_mcqs || 0,
        totalExams: r.total_exams || 0,
        totalQuestions: totalQ,
        correctCount: correctQ,
        accuracy,
        dominantPattern,
        patternCounts,
        notesCount: r.notes_count || 0,
        masteryPercent: mastery
      };
    });

    res.json({ chapters: chapterReports });
  });
});

// ─── 3. QUESTIONS API (Default 10 MCQs) ──────────────────────────
app.get('/api/questions', (req, res) => {
  const { chapter_id, paper, limit = 10 } = req.query;
  const count = parseInt(limit) || 10;

  if (chapter_id) {
    db.all(`
      SELECT q.id, q.chapter_id, q.topic_bn, q.topic_en, q.text_bn, q.options_json,
             q.correct_index, q.explanation_bn, q.trap_hint_bn, c.name_bn as chapter_name, c.paper
      FROM questions q
      JOIN chapters c ON q.chapter_id = c.id
      WHERE q.chapter_id = ? AND ${AI_OK}
      ORDER BY RANDOM() LIMIT ?
    `, [chapter_id, count], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      // If chapter has fewer than requested count, fill remaining from same paper so student always gets 10 questions
      if (rows.length < count) {
        const remaining = count - rows.length;
        const existingIds = rows.map(r => r.id);
        const placeholders = existingIds.length ? `AND q.id NOT IN (${existingIds.join(',')})` : '';

        db.all(`
          SELECT q.id, q.chapter_id, q.topic_bn, q.topic_en, q.text_bn, q.options_json,
                 q.correct_index, q.explanation_bn, q.trap_hint_bn, c.name_bn as chapter_name, c.paper
          FROM questions q
          JOIN chapters c ON q.chapter_id = c.id
          WHERE c.paper = (SELECT paper FROM chapters WHERE id = ?) AND ${AI_OK} ${placeholders}
          ORDER BY RANDOM() LIMIT ?
        `, [chapter_id, remaining], (err2, moreRows) => {
          const combined = [...rows, ...(moreRows || [])];
          return res.json({ questions: formatQuestions(combined) });
        });
      } else {
        return res.json({ questions: formatQuestions(rows) });
      }
    });
  } else {
    // General diagnostic exam (10 questions)
    let sql = `
      SELECT q.id, q.chapter_id, q.topic_bn, q.topic_en, q.text_bn, q.options_json,
             q.correct_index, q.explanation_bn, q.trap_hint_bn, c.name_bn as chapter_name, c.paper
      FROM questions q
      JOIN chapters c ON q.chapter_id = c.id
    `;
    const params = [];
    sql += ` WHERE ${AI_OK} `;
    if (paper) {
      sql += ` AND c.paper = ? `;
      params.push(paper);
    }
    sql += ` ORDER BY RANDOM() LIMIT ? `;
    params.push(count);

    db.all(sql, params, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ questions: formatQuestions(rows) });
    });
  }
});

// ─── COMPILE CHAPTER LIVING STUDY DOCUMENT (MULTI-EXAM COGNITIVE ENGINE) ───
async function compileChapterLivingNote(targetChapterId, items, sessionId, aiMap = null) {
  if (!targetChapterId) return null;

  return new Promise((resolve) => {
    // 1. Fetch chapter info
    db.get(`SELECT id, paper, chapter_no, name_bn, name_en FROM chapters WHERE id = ?`, [targetChapterId], (cErr, chapter) => {
      if (cErr || !chapter) {
        console.warn('Could not find chapter for ID:', targetChapterId);
        return resolve(null);
      }

      // 2. Fetch existing living note for this chapter
      db.get(`SELECT * FROM chapter_living_notes WHERE chapter_id = ?`, [targetChapterId], (nErr, existingRow) => {
        let prevDoc = {
          version: 0,
          exams_count: 0,
          mastery_percent: 40,
          comparison_table: [],
          danger_traps: [],
          memory_tricks: [],
          uncharted_primers: [],
          mastered_concepts: []
        };

        let isSameSession = false;
        if (existingRow) {
          try {
            prevDoc = {
              version: existingRow.version || 0,
              exams_count: existingRow.exams_count || 0,
              mastery_percent: existingRow.mastery_percent || 40,
              comparison_table: JSON.parse(existingRow.comparison_table_json || '[]'),
              danger_traps: JSON.parse(existingRow.danger_traps_json || '[]'),
              memory_tricks: JSON.parse(existingRow.memory_tricks_json || '[]'),
              uncharted_primers: JSON.parse(existingRow.uncharted_primers_json || '[]'),
              mastered_concepts: JSON.parse(existingRow.mastered_concepts_json || '[]')
            };
            if (existingRow.last_exam_session_id === sessionId) {
              isSameSession = true;
            }
          } catch (e) {
            console.error('Error parsing existing living note JSON:', e);
          }
        }

        const newVersion = isSameSession ? (prevDoc.version || 1) : (prevDoc.version + 1);
        const newExamsCount = isSameSession ? (prevDoc.exams_count || 1) : (prevDoc.exams_count + 1);

        let updatedComparisonTable = [...prevDoc.comparison_table];
        let updatedDangerTraps = [...prevDoc.danger_traps];
        let updatedMemoryTricks = [...prevDoc.memory_tricks];
        let updatedUnchartedPrimers = [...prevDoc.uncharted_primers];
        let updatedMasteredConcepts = [...prevDoc.mastered_concepts];

        items.forEach(item => {
          const qId = item.questionId || item.id;
          const p = item.patternType !== undefined ? item.patternType : item.pattern_type;
          const topic = item.topic || item.topic_bn || chapter.name_bn;
          const qStem = item.questionText || item.text_bn || 'মেডিকেল জীববিজ্ঞান প্রশ্ন';
          const options = item.options || (item.options_json ? JSON.parse(item.options_json) : []);
          const correctAns = (options && item.correctAnswerIndex !== undefined && options[item.correctAnswerIndex])
            ? options[item.correctAnswerIndex]
            : (item.correctAnswerText || 'সঠিক উত্তর');
          const finalChoice = item.finalChoiceText || (item.finalAnswerIndex !== null && options && options[item.finalAnswerIndex]) || 'কোনো অপশন নয়';
          const firstChoice = item.firstChoiceText || '';
          const explanation = item.explanation || item.explanation_bn || `${correctAns} হলো সঠিক বৈজ্ঞানিক তথ্য।`;
          const trapHint = item.trap || item.trap_hint_bn || '';

          // Look for AI enhanced note if available
          const aiNote = aiMap ? aiMap.get(qId) : null;

          // A. RESOLUTION OR REPEAT ESCALATION FOR MISTAKES
          const existingTrapIdx = updatedDangerTraps.findIndex(t => t.questionId === qId || t.stem === qStem);
          if (existingTrapIdx !== -1) {
            if (item.isCorrect && !isSameSession) {
              // RESOLVED IN THIS EXAM! Remove from danger traps and add to mastered concepts
              const resolvedTrap = updatedDangerTraps[existingTrapIdx];
              updatedDangerTraps.splice(existingTrapIdx, 1);
              updatedMasteredConcepts.unshift({
                topic: resolvedTrap.topic || topic,
                stem: qStem,
                resolvedFrom: `Exam ${prevDoc.exams_count || 1} Mistake`,
                resolutionNote: `পূর্ববর্তী পরীক্ষায় ভুল হয়েছিল, তবে অধ্যায় রিটেকে (${newExamsCount}ম পরীক্ষা) শতভাগ সঠিক ও দ্রুত উত্তর দিয়ে আয়ত্ত করা হয়েছে!`,
                speedSec: item.timeTaken || 3.0,
                resolvedAtExam: newExamsCount
              });
            } else if (!item.isCorrect) {
              // REPEATED MISTAKE!
              const trapObj = updatedDangerTraps[existingTrapIdx];
              if (!isSameSession) {
                trapObj.repeatCount = (trapObj.repeatCount || 1) + 1;
                trapObj.isRepeat = true;
              }
              trapObj.lastChoice = finalChoice;
              trapObj.alertLevel = 'DANGER_REPEAT';
              trapObj.lastSessionId = sessionId;
              if (aiNote && aiNote.medicalTrapAlert) trapObj.trap = aiNote.medicalTrapAlert;
            }
          } else if (!item.isCorrect && (p === 5 || p === 4 || p === 2 || p === 7)) {
            // New Danger Trap
            updatedDangerTraps.push({
              questionId: qId,
              topic,
              stem: qStem,
              choice: finalChoice,
              correctChoice: correctAns,
              trap: (aiNote && aiNote.medicalTrapAlert) || trapHint || explanation,
              isRepeat: false,
              repeatCount: 1,
              patternType: p,
              speedSec: item.timeTaken,
              alertLevel: p === 5 ? 'CONFIDENT_ERROR' : 'TRAP_ERROR',
              lastSessionId: sessionId
            });
          }

          // B. UNIFIED COMPARISON TABLE (Pattern 3 & 4: Option Switches)
          if (p === 3 || p === 4) {
            const compIdx = updatedComparisonTable.findIndex(c => c.questionId === qId || c.topic === topic);
            const compItem = {
              questionId: qId,
              topic,
              option1: (aiNote && aiNote.comparisonBox?.option2?.name) || firstChoice || 'বিভ্রান্তিকর অপশন',
              option2: (aiNote && aiNote.comparisonBox?.option1?.name) || finalChoice || correctAns,
              correctOption: correctAns,
              keyDiff: (aiNote && aiNote.comparisonBox?.keyDifference) || trapHint || `${correctAns} সঠিক কারণ এটি সরাসরি ${topic}-এর কার্যপ্রণালীর সাথে জড়িত।`,
              isResolved: p === 3,
              status: p === 3 ? 'দ্বিধাগ্রস্ত নির্ভুল (Resolved)' : 'ফাঁদে বিভ্রান্তি (Active Confusion)',
              lastExam: newExamsCount
            };
            if (compIdx !== -1) {
              updatedComparisonTable[compIdx] = compItem;
            } else {
              updatedComparisonTable.push(compItem);
            }
          } else if (item.isCorrect && item.switchCount === 0) {
            const compIdx = updatedComparisonTable.findIndex(c => c.questionId === qId);
            if (compIdx !== -1) {
              updatedComparisonTable[compIdx].isResolved = true;
              updatedComparisonTable[compIdx].status = 'রিটেকে সফলভাবে স্পষ্টকৃত ✅';
            }
          }

          // C. MEMORY MNEMONICS (Patterns 1 & 2: Latency > 6s)
          if (p === 1 || p === 2) {
            const memIdx = updatedMemoryTricks.findIndex(m => m.topic === topic);
            const memObj = {
              topic,
              latencySec: item.timeTaken,
              mnemonic: (aiNote && aiNote.memoryTrick) || trapHint || `💡 দ্রুত স্মৃতির ছন্দ: "${topic}" মনে রাখতে "${correctAns}"-এর মূল কি-ওয়ার্ড মনে রাখুন।`,
              speedTrigger: `⚡ ৩-সেকেন্ড ইনস্ট্যান্ট হুক: "${topic}" দেখলেই সরাসরি "${correctAns}" রিকল করুন।`
            };
            if (memIdx !== -1) {
              updatedMemoryTricks[memIdx] = memObj;
            } else {
              updatedMemoryTricks.push(memObj);
            }
          }

          // D. UNCHARTED PRIMERS (Pattern 7: Unattempted)
          if (p === 7) {
            const unIdx = updatedUnchartedPrimers.findIndex(u => u.questionId === qId || u.topic === topic);
            const unObj = {
              questionId: qId,
              topic,
              stem: qStem,
              primerText: `📖 অ্যাডমিশন মাস্ট-নো প্রাইমার: "${qStem}"—এর সঠিক উত্তর হলো "${correctAns}"।`,
              keyFacts: (aiNote && aiNote.coreConcept) || explanation
            };
            if (unIdx === -1) {
              updatedUnchartedPrimers.push(unObj);
            }
          } else {
            const unIdx = updatedUnchartedPrimers.findIndex(u => u.questionId === qId);
            if (unIdx !== -1) {
              updatedUnchartedPrimers.splice(unIdx, 1);
            }
          }

          // E. MASTERED CONCEPTS (Pattern 0)
          if (p === 0 && item.isCorrect) {
            const hasMastered = updatedMasteredConcepts.some(m => m.topic === topic);
            if (!hasMastered) {
              updatedMasteredConcepts.push({
                topic,
                stem: qStem,
                speedSec: item.timeTaken,
                resolvedFrom: 'First-Attempt Instant Recall',
                resolutionNote: '৬ সেকেন্ডের মধ্যে কোনো দ্বিধা ছাড়া নির্ভুল উত্তর।'
              });
            }
          }
        });

        // Calculate Mastery Percentage
        const totalTracked = updatedComparisonTable.length + updatedDangerTraps.length + updatedMasteredConcepts.length;
        const resolvedTracked = updatedMasteredConcepts.length + updatedComparisonTable.filter(c => c.isResolved).length;
        let calculatedMastery = 45;
        if (totalTracked > 0) {
          calculatedMastery = Math.min(100, Math.max(30, Math.round((resolvedTracked / totalTracked) * 100)));
        }

        db.run(`
          INSERT INTO chapter_living_notes (
            user_id, chapter_id, paper, chapter_no, title_bn, version, exams_count, mastery_percent,
            comparison_table_json, danger_traps_json, memory_tricks_json, uncharted_primers_json,
            mastered_concepts_json, last_exam_session_id, updated_at
          ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(chapter_id) DO UPDATE SET
            version = excluded.version,
            exams_count = excluded.exams_count,
            mastery_percent = excluded.mastery_percent,
            comparison_table_json = excluded.comparison_table_json,
            danger_traps_json = excluded.danger_traps_json,
            memory_tricks_json = excluded.memory_tricks_json,
            uncharted_primers_json = excluded.uncharted_primers_json,
            mastered_concepts_json = excluded.mastered_concepts_json,
            last_exam_session_id = excluded.last_exam_session_id,
            updated_at = CURRENT_TIMESTAMP
        `, [
          targetChapterId,
          chapter.paper,
          chapter.chapter_no,
          chapter.name_bn,
          newVersion,
          newExamsCount,
          calculatedMastery,
          JSON.stringify(updatedComparisonTable),
          JSON.stringify(updatedDangerTraps),
          JSON.stringify(updatedMemoryTricks),
          JSON.stringify(updatedUnchartedPrimers),
          JSON.stringify(updatedMasteredConcepts),
          sessionId
        ], function (insErr) {
          if (insErr) {
            console.error('Error updating chapter_living_notes:', insErr);
            return resolve(null);
          }

          resolve({
            id: this.lastID || (existingRow ? existingRow.id : null),
            chapterId: targetChapterId,
            paper: chapter.paper,
            chapterNo: chapter.chapter_no,
            titleBn: chapter.name_bn,
            version: newVersion,
            examsCount: newExamsCount,
            masteryPercent: calculatedMastery,
            comparisonTable: updatedComparisonTable,
            dangerTraps: updatedDangerTraps,
            memoryTricks: updatedMemoryTricks,
            unchartedPrimers: updatedUnchartedPrimers,
            masteredConcepts: updatedMasteredConcepts,
            lastExamSessionId: sessionId
          });
        });
      });
    });
  });
}

// ─── 4. EXAM SUBMISSION & 7-PATTERN TELEMETRY ────────────────────
app.post('/api/exams/submit', (req, res) => {
  const { chapterId, telemetry } = req.body;

  if (!telemetry || !Array.isArray(telemetry) || telemetry.length === 0) {
    return res.status(400).json({ error: 'telemetry array is required' });
  }

  const totalQuestions = telemetry.length;
  let correctCount = 0;
  let totalTime = 0;
  const patternCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 0: 0 };

  const classifiedItems = telemetry.map(t => {
    totalTime += (t.timeTaken || 0);
    if (t.isCorrect) correctCount++;

    let pattern = 0;
    const hasAnswer = t.finalAnswerIndex !== null && t.finalAnswerIndex !== undefined;
    const wasSkipped = Boolean(t.wasSkipped);
    const answeredAtEnd = Boolean(t.answeredAtEnd || t.answeredAfterSkip);

    // Pattern 7: Unattempted / Missed Topic (Left blank, timed out, or skipped and never answered/confirmed)
    if (!hasAnswer || (wasSkipped && !answeredAtEnd)) {
      pattern = 7;
    }
    // Pattern 6: Skipped initially, but came back and answered at the end
    else if (wasSkipped && answeredAtEnd) {
      pattern = 6;
    }
    // Pattern 3: Switched options and got it right
    else if (t.switchCount >= 1 && t.isCorrect) {
      pattern = 3;
    }
    // Pattern 4: Switched options and got it wrong
    else if (t.switchCount >= 1 && !t.isCorrect) {
      pattern = 4;
    }
    // Pattern 5: Confidently Wrong (<=6s, 0 switches, was NEVER skipped, and wrong!)
    else if (!t.isCorrect && t.timeTaken <= 6 && t.switchCount === 0 && !wasSkipped) {
      pattern = 5;
    }
    // Pattern 2: Slow + Wrong (>6s, 0 switches, wrong)
    else if (!t.isCorrect && t.timeTaken > 6 && t.switchCount === 0) {
      pattern = 2;
    }
    // Pattern 1: Slow + Correct (>6s, 0 switches, right)
    else if (t.isCorrect && t.timeTaken > 6 && t.switchCount === 0) {
      pattern = 1;
    }
    // Pattern 0: Mastered (<=6s, 0 switches, right, never skipped)
    else {
      pattern = 0;
    }

    patternCounts[pattern] = (patternCounts[pattern] || 0) + 1;
    return { ...t, patternType: pattern };
  });

  const accuracy = parseFloat(((correctCount / totalQuestions) * 100).toFixed(1));
  const avgTime = parseFloat((totalTime / totalQuestions).toFixed(1));

  let dominantPattern = 0;
  let maxCount = 0;
  for (let p = 1; p <= 7; p++) {
    if (patternCounts[p] > maxCount) {
      maxCount = patternCounts[p];
      dominantPattern = p;
    }
  }
  if (maxCount === 0 && patternCounts[0] > 0) {
    dominantPattern = 0; // All mastered
  }

  db.run(`
    INSERT INTO exam_sessions (user_id, chapter_id, total_questions, score, accuracy, avg_time, dominant_pattern)
    VALUES (1, ?, ?, ?, ?, ?, ?)
  `, [chapterId || null, totalQuestions, correctCount, accuracy, avgTime, dominantPattern], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    const sessionId = this.lastID;

    const insertLog = db.prepare(`
      INSERT INTO telemetry_logs (
        session_id, question_id, time_taken, switch_count, click_path_json,
        was_skipped, answered_at_end, is_correct, pattern_type, first_choice, final_choice
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    classifiedItems.forEach(item => {
      insertLog.run(
        sessionId,
        item.questionId,
        item.timeTaken || 0,
        item.switchCount || 0,
        JSON.stringify(item.clickPath || []),
        item.wasSkipped ? 1 : 0,
        (item.answeredAtEnd || item.answeredAfterSkip) ? 1 : 0,
        item.isCorrect ? 1 : 0,
        item.patternType,
        item.firstChoiceText || null,
        item.finalChoiceText || null
      );
    });
    insertLog.finalize();

    // ─── BUILD 5-BOX STRUCTURED STUDY NOTES FROM SESSION TELEMETRY ───
    const compTable = [];
    const dangerTraps = [];
    const memoryTricks = [];
    const unchartedPrimers = [];
    const masteredConcepts = [];

    classifiedItems.forEach(item => {
      const p = item.patternType;
      const qStem = item.questionText || item.text_bn || 'মেডিকেল জীববিজ্ঞান প্রশ্ন';
      const topic = item.topic || item.topic_bn || item.chapterName || 'জীববিজ্ঞান';
      const options = item.options || [];
      const correctAns = (options && item.correctAnswerIndex !== undefined && options[item.correctAnswerIndex])
        ? options[item.correctAnswerIndex]
        : (item.correctAnswerText || 'সঠিক উত্তর');
      const finalChoice = item.finalChoiceText || (item.finalAnswerIndex !== null && options && options[item.finalAnswerIndex]) || 'কোনো অপশন নয়';
      const firstChoice = item.firstChoiceText || '';
      const explanation = item.explanation || item.explanation_bn || `${correctAns} হলো সঠিক বৈজ্ঞানিক তথ্য।`;
      const trap = item.trap || item.trap_hint_bn || '';

      // Box 1: Option Hesitation Table (Pattern 3 & 4)
      if (p === 3 || p === 4) {
        compTable.push({
          questionId: item.questionId,
          topic,
          stem: qStem,
          option1: firstChoice || 'বিভ্রান্তিকর অপশন',
          option2: finalChoice || correctAns,
          correctOption: correctAns,
          keyDiff: trap || `${correctAns} সঠিক উত্তর কারণ এটি সরাসরি ${topic}-এর সাথে জড়িত।`,
          isResolved: p === 3,
          status: p === 3 ? 'দ্বিধা সত্ত্বেও সঠিক ✅' : 'ফাঁদে বিভ্রান্তি ⚠️'
        });
      }

      // Box 2: Fast Careless Mistakes & Traps (Pattern 5, 4, 2, 7 when wrong)
      if (!item.isCorrect && (p === 5 || p === 4 || p === 2 || p === 7)) {
        dangerTraps.push({
          questionId: item.questionId,
          topic,
          stem: qStem,
          choice: finalChoice,
          correctChoice: correctAns,
          trap: trap || explanation || 'বিভ্রান্তিকর অপশনের ফাঁদে পড়ে ভুল হয়েছে।',
          isRepeat: false,
          repeatCount: 1,
          speedSec: item.timeTaken,
          alertLevel: p === 5 ? 'FAST_MISTAKE' : 'CARELESS_ERROR'
        });
      }

      // Box 3: Memory Mnemonics for Latency > 6s (Pattern 1 & 2)
      if (p === 1 || p === 2) {
        memoryTricks.push({
          topic,
          stem: qStem,
          latencySec: item.timeTaken,
          mnemonic: trap ? `💡 মনে রাখার সহজ ছন্দ: ${trap}` : `💡 মনে রাখার সহজ টেকনিক: "${topic}" মনে রাখতে "${correctAns}"-এর মূল কি-ওয়ার্ড মনে রাখুন।`,
          speedTrigger: `⚡ ৫-সেকেন্ডে রিকল করার কৌশল: "${topic}" দেখলেই সরাসরি "${correctAns}" মনে করুন।`
        });
      }

      // Box 4: Skipped Questions (Pattern 7 & 6)
      if (p === 7 || (p === 6 && item.wasSkipped)) {
        unchartedPrimers.push({
          questionId: item.questionId,
          topic,
          stem: qStem,
          primerText: `📖 এই প্রশ্নের জন্য আবশ্যকীয় তথ্য: "${qStem}"-এর সঠিক উত্তর হলো "${correctAns}"।`,
          keyFacts: explanation
        });
      }

      // Box 5: Mastered Concepts (Pattern 0)
      if (p === 0 && item.isCorrect) {
        masteredConcepts.push({
          topic,
          stem: qStem,
          speedSec: item.timeTaken,
          resolvedFrom: 'First-Attempt Instant Recall',
          resolutionNote: `${item.timeTaken} সেকেন্ডে কোনো দ্বিধা ছাড়া শতভাগ নির্ভুল উত্তর!`
        });
      }
    });

    const sessionNotes = {
      titleBn: 'এই পরীক্ষার স্মার্ট রিভিশন নোট',
      version: 1,
      examsCount: 1,
      masteryPercent: accuracy,
      comparisonTable: compTable,
      dangerTraps: dangerTraps,
      memoryTricks: memoryTricks,
      unchartedPrimers: unchartedPrimers,
      masteredConcepts: masteredConcepts
    };

    // Determine target chapter for living note compilation
    const targetChapterId = chapterId || (classifiedItems[0] && (classifiedItems[0].chapterId || classifiedItems[0].chapter_id)) || null;

    if (targetChapterId) {
      compileChapterLivingNote(targetChapterId, classifiedItems, sessionId)
        .then(livingDoc => {
          res.json({
            sessionId,
            totalQuestions,
            correctCount,
            accuracy,
            avgTime,
            dominantPattern,
            patternCounts,
            classifiedItems,
            sessionNotes,
            chapterLivingNote: livingDoc || sessionNotes
          });
        })
        .catch(cErr => {
          console.error('Error compiling chapter living note on submit:', cErr);
          res.json({
            sessionId,
            totalQuestions,
            correctCount,
            accuracy,
            avgTime,
            dominantPattern,
            patternCounts,
            classifiedItems,
            sessionNotes,
            chapterLivingNote: sessionNotes
          });
        });
    } else {
      res.json({
        sessionId,
        totalQuestions,
        correctCount,
        accuracy,
        avgTime,
        dominantPattern,
        patternCounts,
        classifiedItems,
        sessionNotes,
        chapterLivingNote: sessionNotes
      });
    }
  });
});

// ─── HELPER: Deterministic Rule-Based Note Generator for 7 Patterns ───
function buildDeterministicNote(item) {
  const patternType = parseInt(item.patternType || item.pattern_type || 7);
  const qText = item.questionText || item.text_bn || 'জীববিজ্ঞান প্রশ্ন';
  const options = item.options || (item.options_json ? JSON.parse(item.options_json) : []);
  const correctIdx = item.correctAnswerIndex !== undefined ? item.correctAnswerIndex : item.correct_index;
  const correctText = (options && correctIdx !== undefined && options[correctIdx]) ? options[correctIdx] : (item.correctAnswerText || 'সঠিক উত্তর');
  const topic = item.topic || item.topic_bn || item.chapterName || 'জীববিজ্ঞান ধারণা';
  const explanation = item.explanation || item.explanation_bn || `${correctText} হলো এই প্রশ্নের সঠিক বৈজ্ঞানিক তথ্য।`;
  const trapHint = item.trap || item.trap_hint_bn || '';
  const firstChoice = item.firstChoiceText || (item.clickPath && item.clickPath[0]) || '';
  const finalChoice = item.finalChoiceText || (item.finalAnswerIndex !== null && options && options[item.finalAnswerIndex]) || 'কোনো অপশন নয়';
  const timeSec = item.timeTaken || 1;

  let patternName = '';
  let behaviorSummary = '';
  let diagnosis = '';
  let coreConcept = explanation;
  let comparisonBox = null;
  let memoryTrick = '';
  let medicalTrapAlert = '';

  switch (patternType) {
    case 1: // Slow + Correct (>6s, 0 switch, Correct)
      patternName = 'Slow + Correct (স্মৃতি মন্থর / Memory Fade)';
      behaviorSummary = `সময় বেশি লেগেছে (${timeSec} সে. > ৬ সে.), কোনো অপশন পরিবর্তন না করেই সঠিক উত্তর (${correctText}) দিয়েছেন।`;
      diagnosis = `টপিকটি আপনার জানা আছে, কিন্তু পরীক্ষার চাপে মস্তিষ্ক থেকে দ্রুত তথ্য রিকল করতে দেরি হচ্ছে। মেডিকেল ভর্তি পরীক্ষায় প্রতি এমসিকিউ-তে মাত্র ৩৬-৪০ সেকেন্ড সময় পাওয়া যায়; তাই এই ধরনের বিলম্ব পরীক্ষার শেষ অংশে মারাত্মক সময় সংকট তৈরি করবে।`;
      memoryTrick = trapHint ? `💡 দ্রুত স্মৃতির কৌশল: "${trapHint}" মনে রাখুন।` : `💡 ৩-সেকেন্ড স্পিড হুক: "${topic}" দেখলেই সরাসরি "${correctText}" রিকল করার অভ্যাস গড়ে তুলুন।`;
      medicalTrapAlert = `ধীরগতির কারণে শেষের সহজ প্রশ্নগুলোর জন্য সময় কম পড়তে পারে। সময় নিয়ন্ত্রণে বেশি নজর দিন।`;
      break;

    case 2: // Slow + Wrong (>6s, 0 switch, Wrong)
      patternName = 'Slow + Wrong (কনসেপ্ট অস্পষ্ট / Concept Gap)';
      behaviorSummary = `সময় বেশি লেগেছে (${timeSec} সে.) এবং ভুল অপশন (${finalChoice}) নির্বাচন করেছেন।`;
      diagnosis = `টপিকটিতে মৌলিক ধারণার স্পষ্ট ঘাটতি রয়েছে। যথেষ্ট সময় নিয়েও সঠিক উত্তর না আসা নির্দেশ করে বিষয়টি পুনরায় মূল পাঠ্যবই থেকে পড়া আবশ্যক।`;
      memoryTrick = trapHint ? `💡 কনসেপ্ট স্পষ্টীকরণ: ${trapHint}` : `💡 মূল ভিত্তি: ${explanation}`;
      medicalTrapAlert = `অস্পষ্ট ধারণা নিয়ে বেশি সময় নষ্ট করা এবং ভুল দাগানো মেডিকেল পরীক্ষায় দ্বিগুণ ক্ষতি (-০.২৫ মার্কস কাটা ও সময় অপচয়)।`;
      break;

    case 3: // Switched + Correct (>=1 switch, Correct)
      patternName = 'Switched + Correct (দ্বিধাগ্রস্ত নির্ভুল / Ambiguity Hesitation)';
      behaviorSummary = `অপশন পরিবর্তন: '${firstChoice || 'অন্য অপশন'}' থেকে '${finalChoice}' এ সুইচ করে অবশেষে সঠিক উত্তর দিয়েছেন।`;
      diagnosis = `সঠিক উত্তর দিতে পারলেও দুটি অপশনের মধ্যে সূক্ষ্ম তফাত না বোঝায় তীব্র দ্বিধাদ্বন্দ্বে ভুগছিলেন। এই অনিশ্চয়তা পরবর্তী পরীক্ষায় ভুল সিদ্ধান্তের কারণ হতে পারে।`;
      comparisonBox = {
        option1: {
          name: finalChoice || correctText,
          definition: explanation
        },
        option2: {
          name: firstChoice || 'বিভ্রান্তিকর অপশন',
          definition: trapHint || 'শিক্ষার্থীদের বিভ্রান্ত করার জন্য সাধারণ অল্টারনেটিভ অপশন।'
        },
        keyDifference: trapHint || `সঠিক উত্তর "${finalChoice}" সরাসরি ${topic} এর মূল বৈশিষ্ট্য বহন করে, অপর অপশনটি নয়।`
      };
      memoryTrick = `💡 দুইয়ের তফাত মনে রাখার ছন্দ: ${trapHint || 'দুটো অপশনের কার্যপদ্ধতি সম্পূর্ণ আলাদা।'}`;
      medicalTrapAlert = `মেডিকেল ভর্তি পরীক্ষায় প্রশ্নকর্তারা প্রায়ই এমন অপশন পাশাপাশি রাখেন যা একই অধ্যায়ের দুটি কাছাকাছি বিষয়কে নির্দেশ করে।`;
      break;

    case 4: // Switched + Wrong (>=1 switch, Wrong)
      patternName = 'Switched + Wrong (ফাঁদে বিভ্রান্তি / Distractor Trap)';
      behaviorSummary = `অপশন পরিবর্তন করে '${finalChoice}' বেছে নিয়েছেন এবং উত্তরটি ভুল হয়েছে (সঠিক ছিল: ${correctText})।`;
      diagnosis = `প্রশ্নকর্তার সাজানো বিভ্রান্তিকর ফাঁদে (Distractor Trap) পা দিয়েছেন। সঠিক উত্তরের কাছাকাছি পৌঁছালেও ভুল কনসেপ্টের প্ররোচনায় ভুল অপশনটি বেছে নিয়েছেন।`;
      comparisonBox = {
        option1: {
          name: `${correctText} (সঠিক উত্তর)`,
          definition: explanation
        },
        option2: {
          name: `${finalChoice} (আপনার বেছে নেওয়া ফাঁদ)`,
          definition: trapHint || 'একটি প্রচলিত বিভ্রান্তিকর ভুল ধারণা।'
        },
        keyDifference: trapHint || `সঠিক "${correctText}" যেখানে মূল কার্য সম্পন্ন করে, সেখানে "${finalChoice}" ভিন্ন শারীরবৃত্তীয় প্রক্রিয়ার সাথে জড়িত।`
      };
      medicalTrapAlert = `⚠️ ফাঁদ বিশ্লেষণ: মেডিকেল ভর্তি পরীক্ষায় এমন অপশন থাকে যা প্রথম দেখায় সঠিক মনে হয়। প্রতিটি শব্দের সূক্ষ্ম অর্থ মনে রাখা জরুরি।`;
      memoryTrick = `💡 ট্র্যাপ এড়ানোর ছন্দ: ${trapHint || explanation}`;
      break;

    case 5: // Fast + Wrong (<=6s, 0 switch, Wrong, never skipped)
      patternName = 'Fast + Wrong (ভুল আত্মবিশ্বাস / Confidently Wrong)';
      behaviorSummary = `মাত্র ${timeSec} সেকেন্ডের মধ্যে অতি দ্রুত ভুল অপশন '${finalChoice}' দাগিয়েছেন। (সঠিক: ${correctText})`;
      diagnosis = `মারাত্মক ভুল আত্মবিশ্বাস! প্রশ্নটি সম্পূর্ণ মনোযোগ সহকারে না পড়েই প্রচলিত ধারণার বশবর্তী হয়ে অতি দ্রুত দাগিয়ে ফেলেছেন। মেডিকেল ভর্তি পরীক্ষায় এই জাতীয় ভুল -০.২৫ নেগেটিভ মার্কিং এনে পুরো র‍্যাংকিং পিছিয়ে দেয়।`;
      medicalTrapAlert = `🚨 নেগেটিভ মার্কিং অ্যালার্ট (-০.২৫ Penalty): প্রশ্নকর্তার ফাঁদ ছিল অতি পরিচিত একটি ভুলের পুনরাবৃত্তি করানো। লক্ষ্য করুন: ${trapHint || explanation}`;
      memoryTrick = `💡 অতিরিক্ত আত্মবিশ্বাস নিয়ন্ত্রণের নিয়ম: কোনো প্রশ্ন সহজ মনে হলেও অন্তত ৪ সেকেন্ড সময় নিয়ে 'ব্যতিক্রম' বা 'কোনটি নয়' আছে কি না নিশ্চিত হয়ে দাগান।`;
      break;

    case 6: // Skip & Return (wasSkipped=true, answeredAtEnd=true)
      patternName = 'Skip & Return (আতঙ্কজনিত স্কিপ / Panic Blank)';
      behaviorSummary = `প্রথম দর্শনে প্রশ্নটি ভয় পেয়ে স্কিপ করেছিলেন, কিন্তু পরীক্ষার শেষ ভাগে এসে উত্তর দিয়েছেন।`;
      diagnosis = `পরীক্ষার শুরুতে সাময়িক স্মৃতিবিলোপ (Memory Freeze) বা আত্মবিশ্বাসের অভাবের লক্ষণ। মেডিকেল হলে বিপুল মানসিক চাপে এই প্রশ্নগুলোতে সময় না পেয়ে ছেড়ে আসার ঝুঁকি থাকে।`;
      memoryTrick = `⚡ ৩-সেকেন্ড ইনস্ট্যান্ট রিকল হুক: "${topic}" দেখা মাত্রই "${correctText}" মনে পড়ার ছন্দ: ${trapHint || explanation}`;
      medicalTrapAlert = `পরীক্ষায় প্রশ্ন দেখে ভয় পেলে গভীর শ্বাস নিয়ে মূল কী-ওয়ার্ডে ফোকাস করুন।`;
      break;

    case 7: // Unattempted / Missed (never answered or skipped and left unanswered)
    default:
      patternName = 'Unattempted / Missed (অস্পর্শিত বিষয় / Uncharted Topic)';
      behaviorSummary = `প্রশ্নটির কোনো উত্তর দেওয়া হয়নি বা স্পর্শ না করে স্কিপ করে গেছেন।`;
      diagnosis = `এই টপিকটি আপনার সম্পূর্ণ অপঠিত বা ধারণার অভাবে উত্তর দেওয়ার সাহস পাননি। মেডিকেল ভর্তি পরীক্ষায় কোনো প্রশ্ন আনঅ্যাটেম্পটেড রাখা মানে সরাসরি পিছিয়ে পড়া।`;
      coreConcept = `📖 অ্যাডমিশন মাস্ট-নো প্রাইমার: "${qText}"—এর সঠিক উত্তর হলো "${correctText}"। বৈজ্ঞানিক ব্যাখ্যা: ${explanation}`;
      medicalTrapAlert = `এই টপিকটি (${topic}) মেডিকেল ভর্তি পরীক্ষায় উচ্চ গুরুত্বসম্পন্ন (High-Yield)। অবহেলা না করে আজই পাঠ্যবই থেকে রিভিশন দিন।`;
      memoryTrick = trapHint ? `💡 দ্রুত আয়ত্ত করার টেকনিক: ${trapHint}` : `💡 মনে রাখার মূল তথ্য: ${explanation}`;
      break;
  }

  return {
    questionId: item.questionId || item.id,
    topicName: topic,
    patternType,
    patternName,
    examQuestionExcerpt: qText,
    studentBehaviorSummary: behaviorSummary,
    diagnosis,
    coreConcept,
    comparisonBox,
    memoryTrick,
    medicalTrapAlert,
    adaptiveQuestionIdea: `পরবর্তী রিটেকে ${topic} এর ওপর বিশেষ এমসিকিউ দিয়ে জ্ঞান যাচাই করা হবে।`
  };
}

// ─── 5. LIVING STUDY NOTES GENERATOR (Qwen AI + Resilient Cognitive Engine) ───
app.post('/api/notes/generate', async (req, res) => {
  const { sessionId, items } = req.body;

  let targetItems = items ? items.filter(it => (it.patternType !== undefined ? it.patternType : it.pattern_type) >= 0) : null;
  if (!targetItems && sessionId) {
    targetItems = await new Promise((resolve, reject) => {
      db.all(`
        SELECT t.*, q.text_bn, q.options_json, q.explanation_bn, q.trap_hint_bn, q.topic_bn, q.chapter_id, c.name_bn as chapter_name
        FROM telemetry_logs t
        LEFT JOIN questions q ON t.question_id = q.id
        LEFT JOIN chapters c ON q.chapter_id = c.id
        WHERE t.session_id = ?
      `, [sessionId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  if (!targetItems || targetItems.length === 0) {
    return res.json({ message: 'No questions in exam session', notes: [] });
  }

  // Enrich target items with question table info from SQLite
  const questionIds = targetItems.map(it => it.questionId || it.question_id).filter(Boolean);
  if (questionIds.length > 0) {
    const qDetails = await new Promise((resolve) => {
      const placeholders = questionIds.map(() => '?').join(',');
      db.all(`
        SELECT q.id, q.chapter_id, q.topic_bn, q.text_bn, q.options_json,
               q.correct_index, q.explanation_bn, q.trap_hint_bn, c.name_bn as chapter_name, c.paper
        FROM questions q
        LEFT JOIN chapters c ON q.chapter_id = c.id
        WHERE q.id IN (${placeholders})
      `, questionIds, (err, rows) => {
        if (err || !rows) resolve(new Map());
        else {
          const map = new Map();
          rows.forEach(r => map.set(r.id, r));
          resolve(map);
        }
      });
    });

    targetItems = targetItems.map(it => {
      const qId = it.questionId || it.question_id;
      const details = qDetails.get(qId);
      if (details) {
        return {
          ...it,
          questionId: qId,
          questionText: details.text_bn || it.questionText,
          options: details.options_json ? JSON.parse(details.options_json) : it.options,
          correctAnswerIndex: details.correct_index !== undefined ? details.correct_index : it.correctAnswerIndex,
          explanation: details.explanation_bn || it.explanation,
          trap: details.trap_hint_bn || it.trap,
          topic: details.topic_bn || it.topic,
          chapterId: details.chapter_id || it.chapterId,
          chapterName: details.chapter_name || it.chapterName,
          paper: details.paper || it.paper
        };
      }
      return it;
    });
  }

  // Pre-generate deterministic notes for ALL questions in the exam
  const allNotes = targetItems.map(item => buildDeterministicNote(item));

  // Prioritize top 3 distinct cognitive friction items to enhance with Qwen AI
  const patternBuckets = {};
  targetItems.forEach(item => {
    const p = item.patternType !== undefined ? item.patternType : item.pattern_type;
    if (p > 0) {
      if (!patternBuckets[p]) patternBuckets[p] = [];
      patternBuckets[p].push(item);
    }
  });

  const prioritized = [];
  const priorityOrder = [5, 4, 3, 6, 2, 7, 1];
  for (const p of priorityOrder) {
    if (patternBuckets[p] && patternBuckets[p].length > 0) {
      prioritized.push(patternBuckets[p][0]);
    }
    if (prioritized.length >= 3) break;
  }

  if (prioritized.length < 3) {
    for (const item of targetItems) {
      if ((item.patternType || item.pattern_type) > 0 && !prioritized.find(p => (p.questionId || p.id) === (item.questionId || item.id))) {
        prioritized.push(item);
      }
      if (prioritized.length >= 3) break;
    }
  }

  let finalNotesToSave = allNotes;

  if (prioritized.length > 0) {
    const formattedItemsForPrompt = prioritized.map(item => ({
      questionId: item.questionId || item.id,
      questionText: item.questionText || item.text_bn,
      options: item.options || (item.options_json ? JSON.parse(item.options_json) : []),
      correctAnswerText: (item.options && item.correctAnswerIndex !== undefined) ? item.options[item.correctAnswerIndex] : (item.finalChoiceText || 'সঠিক উত্তর'),
      studentFirstChoice: item.firstChoiceText || 'None',
      studentFinalChoice: item.finalChoiceText || (item.finalAnswerIndex !== null && item.options ? item.options[item.finalAnswerIndex] : 'Skipped / Unattempted'),
      timeTakenSeconds: item.timeTaken,
      patternType: item.patternType || item.pattern_type,
      topic: item.topic || item.topic_bn || 'Biology',
      chapterName: item.chapterName || item.chapter_name || 'Biology'
    }));

    const prompt = `You are AdmitIQ's cognitive study note generator for Bangladesh Medical Admission Test (MAT) Biology students.
Analyze the student's answering behavior below and generate personalized, living study notes in Bangla.

CRITICAL INSTRUCTIONS:
1. Respond ONLY with valid JSON. Do not wrap in markdown or backticks.
2. The notes MUST be directly derived from the student's actual exam questions and telemetry provided below.
3. For Pattern 3 & 4 (Switched Options): You MUST generate a "comparisonBox" specifically contrasting the 2 exact options the student hesitated between!
4. For Pattern 5 (Confidently Wrong): Issue a strict Negative Marking Alert (-0.25 MAT penalty) explaining why their rapid assumption was deadly wrong.
5. For Pattern 7 (Unattempted / Skipped): Explain the high-yield core facts of this skipped topic so they never skip it in the real admission test.
6. For Pattern 1 (Slow + Correct): Provide an instant recognition mnemonic (মনে রাখার ছন্দ) so they recall it under 5 seconds.
7. For Pattern 6 (Skip & Return): Provide a 3-second instant recall hook to eliminate exam freeze.
8. Write all note content in clear, natural, high-yield Bangla with medical admission mnemonics (মনে রাখার ছন্দ).

SCHEMA:
{
  "notes": [
    {
      "questionId": 0,
      "topicName": "string",
      "patternType": 1 to 7,
      "patternName": "string",
      "examQuestionExcerpt": "string (Question stem in Bangla)",
      "studentBehaviorSummary": "string",
      "diagnosis": "string",
      "coreConcept": "string",
      "comparisonBox": {
        "option1": { "name": "string", "definition": "string" },
        "option2": { "name": "string", "definition": "string" },
        "keyDifference": "string"
      },
      "memoryTrick": "string",
      "medicalTrapAlert": "string",
      "adaptiveQuestionIdea": "string"
    }
  ]
}

STUDENT EXAM TELEMETRY DATA:
${JSON.stringify(formattedItemsForPrompt)}`;

    try {
      const rawOutput = await callNotesLlm(prompt);
      let cleaned = rawOutput.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      }

      const parsed = JSON.parse(cleaned);
      if (parsed.notes && Array.isArray(parsed.notes) && parsed.notes.length > 0) {
        const aiMap = new Map();
        parsed.notes.forEach(n => {
          if (n.questionId) aiMap.set(n.questionId, n);
        });

        // Merge Qwen AI enhanced notes into allNotes
        finalNotesToSave = allNotes.map((dNote, idx) => {
          const aiNote = aiMap.get(dNote.questionId) || parsed.notes[idx];
          if (aiNote && (aiNote.questionId === dNote.questionId || idx < parsed.notes.length)) {
            return {
              ...dNote,
              ...aiNote,
              questionId: dNote.questionId,
              patternType: dNote.patternType,
              topicName: aiNote.topicName || dNote.topicName,
              comparisonBox: aiNote.comparisonBox || dNote.comparisonBox,
              medicalTrapAlert: aiNote.medicalTrapAlert || dNote.medicalTrapAlert
            };
          }
          return dNote;
        });
      }
    } catch (aiErr) {
      console.warn('AI LLM generation warning, using high-yield deterministic cognitive notes for all questions:', aiErr.message);
      finalNotesToSave = allNotes;
    }
  }

  const itemMap = new Map();
  targetItems.forEach(it => itemMap.set(it.questionId || it.id, it));

  const savedNotes = [];
  for (const note of finalNotesToSave) {
    const originalItem = itemMap.get(note.questionId) || targetItems[0] || {};
    const finalPatternType = parseInt(note.patternType) || originalItem.patternType || 7;
    const finalTopic = note.topicName || originalItem.topic || originalItem.topic_bn || 'Biology Concept';
    const finalChapterId = originalItem.chapterId || originalItem.chapter_id || null;

    await new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO study_notes (
          user_id, session_id, chapter_id, topic_name, pattern_type, confused_options_json, note_content_json, version, exams_count, mastery_percent
        ) VALUES (1, ?, ?, ?, ?, ?, ?, 1, 1, 45.0)
      `, [
        sessionId || null,
        finalChapterId,
        finalTopic,
        finalPatternType,
        JSON.stringify([note.comparisonBox?.option1?.name, note.comparisonBox?.option2?.name].filter(Boolean)),
        JSON.stringify({
          ...note,
          patternType: finalPatternType,
          topicName: finalTopic,
          questionId: originalItem.questionId || originalItem.id,
          chapterId: finalChapterId,
          chapterName: originalItem.chapterName || originalItem.chapter_name
        })
      ], function (err) {
        if (err) reject(err);
        else {
          savedNotes.push({
            id: this.lastID,
            sessionId: sessionId || null,
            chapterId: finalChapterId,
            chapterName: originalItem.chapterName || originalItem.chapter_name || 'Biology',
            ...note,
            patternType: finalPatternType,
            topicName: finalTopic,
            version: 1,
            examsCount: 1,
            masteryPercent: 45.0
          });
          resolve();
        }
      });
    });
  }

  // Enrich living chapter document with AI notes
  const primaryChapterId = targetItems[0]?.chapterId || targetItems[0]?.chapter_id || null;
  let compiledChapterNote = null;
  if (primaryChapterId) {
    const aiNotesLookup = new Map();
    finalNotesToSave.forEach(n => {
      if (n.questionId) aiNotesLookup.set(n.questionId, n);
    });
    try {
      compiledChapterNote = await compileChapterLivingNote(primaryChapterId, targetItems, sessionId, aiNotesLookup);
    } catch (e) {
      console.warn('Could not compile chapter living note in notes/generate:', e.message);
    }
  }

  res.json({
    success: true,
    sessionId,
    count: savedNotes.length,
    notes: savedNotes,
    chapterLivingNote: compiledChapterNote
  });
});

// ─── 6. UNIFIED CHAPTER LIVING DOCUMENTS REPOSITORY API ───────────
app.get('/api/notes/living', (req, res) => {
  const { chapter_id, paper } = req.query;
  let sql = `
    SELECT ln.*, c.name_bn as chapter_name, c.paper, c.chapter_no
    FROM chapter_living_notes ln
    JOIN chapters c ON ln.chapter_id = c.id
    WHERE 1=1
  `;
  const params = [];
  if (chapter_id) {
    sql += ` AND ln.chapter_id = ? `;
    params.push(chapter_id);
  }
  if (paper) {
    sql += ` AND c.paper = ? `;
    params.push(paper);
  }
  sql += ` ORDER BY c.paper, c.chapter_no `;

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const livingNotes = rows.map(r => ({
      id: r.id,
      chapterId: r.chapter_id,
      chapterName: r.chapter_name,
      paper: r.paper,
      chapterNo: r.chapter_no,
      titleBn: r.title_bn || r.chapter_name,
      version: r.version,
      examsCount: r.exams_count,
      masteryPercent: r.mastery_percent,
      comparisonTable: JSON.parse(r.comparison_table_json || '[]'),
      dangerTraps: JSON.parse(r.danger_traps_json || '[]'),
      memoryTricks: JSON.parse(r.memory_tricks_json || '[]'),
      unchartedPrimers: JSON.parse(r.uncharted_primers_json || '[]'),
      masteredConcepts: JSON.parse(r.mastered_concepts_json || '[]'),
      lastExamSessionId: r.last_exam_session_id,
      updatedAt: r.updated_at
    }));

    res.json({ livingNotes });
  });
});

// ─── 6.1 GET SINGLE CHAPTER LIVING NOTE ───────────────────────────
app.get('/api/chapters/:id/living-note', (req, res) => {
  const chapterId = req.params.id;
  db.get(`
    SELECT ln.*, c.name_bn as chapter_name, c.paper, c.chapter_no
    FROM chapter_living_notes ln
    JOIN chapters c ON ln.chapter_id = c.id
    WHERE ln.chapter_id = ?
  `, [chapterId], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.json({ livingNote: null });

    res.json({
      livingNote: {
        id: row.id,
        chapterId: row.chapter_id,
        chapterName: row.chapter_name,
        paper: row.paper,
        chapterNo: row.chapter_no,
        titleBn: row.title_bn || row.chapter_name,
        version: row.version,
        examsCount: row.exams_count,
        masteryPercent: row.mastery_percent,
        comparisonTable: JSON.parse(row.comparison_table_json || '[]'),
        dangerTraps: JSON.parse(row.danger_traps_json || '[]'),
        memoryTricks: JSON.parse(row.memory_tricks_json || '[]'),
        unchartedPrimers: JSON.parse(row.uncharted_primers_json || '[]'),
        masteredConcepts: JSON.parse(row.mastered_concepts_json || '[]'),
        lastExamSessionId: row.last_exam_session_id,
        updatedAt: row.updated_at
      }
    });
  });
});


// ─── AI-GENERATED RETAKE QUESTION VALIDATION ─────────────────────
function parseAiJson(raw) {
  const cleaned = String(raw || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

function validateGeneratedRetakeQuestion(candidate, chapterId, sourceTexts) {
  if (!candidate || Number(candidate.chapterId) !== Number(chapterId)) return null;
  const text = String(candidate.text || candidate.question || '').trim();
  const options = Array.isArray(candidate.options) ? candidate.options.map(option => String(option || '').trim()) : [];
  const correct = Number(candidate.correct);
  const explanation = String(candidate.explanation || '').trim();
  if (!text || text.length < 12 || text.length > 1200) return null;
  if (options.length !== 4 || options.some(option => !option) || new Set(options.map(option => option.toLowerCase())).size !== 4) return null;
  if (!Number.isInteger(correct) || correct < 0 || correct > 3) return null;
  if (!explanation || explanation.length < 8) return null;
  const normalizedText = text.toLowerCase().replace(/\s+/g, ' ');
  if (sourceTexts.some(source => source === normalizedText)) return null;
  return {
    chapterId: Number(chapterId),
    topicBn: String(candidate.topicBn || candidate.topic || 'অ্যাডাপ্টিভ রিটেক').trim().slice(0, 240),
    text,
    options,
    correct,
    explanation,
    trap: String(candidate.trap || candidate.trapHint || 'নতুন পরিস্থিতিতে একই ধারণাটি প্রয়োগ করুন।').trim().slice(0, 800)
  };
}

async function generateValidatedRetakeQuestions({ chapterId, chapterName, sourceQuestions, targetSignals, count = 5 }) {
  if (!sourceQuestions.length) return [];
  const sourceTexts = sourceQuestions.map(question => String(question.text_bn || question.text || '').toLowerCase().replace(/\s+/g, ' ').trim());
  const prompt = `You are AdmitIQ's biology adaptive-retake question writer. Generate ${count} genuinely new MCQ variations for chapter ${chapterName || chapterId} (chapterId ${chapterId}).
Target the student's misconception signals: ${JSON.stringify(targetSignals || {})}.
Use the source questions only to understand the concept; do not copy their wording, numbers, scenarios, or option order. Vary numbers, scenarios, difficulty, and distractors where scientifically valid. Each question must test the same misconception or nearby concept.
Return ONLY valid JSON in this exact shape: {"questions":[{"chapterId":${Number(chapterId)},"topicBn":"...","text":"...","options":["...","...","...","..."],"correct":0,"explanation":"...","trap":"..."}]}.
Rules: exactly four distinct options; correct is a zero-based integer; one and only one option is correct; no trick or ambiguous wording; use medically accurate HSC Biology content; write in the same language as the source questions.
Source questions:\n${JSON.stringify(sourceQuestions.map(q => ({ text: q.text_bn, options: JSON.parse(q.options_json || '[]'), correct: q.correct_index, explanation: q.explanation_bn, trap: q.trap_hint_bn })))}
Do not include markdown or commentary.`;

  try {
    const raw = await callQwen(prompt);
    const parsed = parseAiJson(raw);
    const candidates = Array.isArray(parsed) ? parsed : parsed.questions;
    if (!Array.isArray(candidates)) return [];
    const accepted = [];
    for (const candidate of candidates.slice(0, count * 2)) {
      const question = validateGeneratedRetakeQuestion(candidate, chapterId, [...sourceTexts, ...accepted.map(item => item.text.toLowerCase().replace(/\s+/g, ' '))]);
      if (!question) continue;
      const inserted = await dbRun(`
        INSERT INTO questions (chapter_id, topic_bn, topic_en, text_bn, options_json, correct_index, explanation_bn, trap_hint_bn)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [question.chapterId, question.topicBn, question.topicBn, question.text, JSON.stringify(question.options), question.correct, question.explanation, question.trap]);
      accepted.push({ ...question, id: inserted.lastID, paper: sourceQuestions[0].paper, chapterName, adaptiveReason: 'AI তৈরি নতুন ভ্যারিয়েশন · একই ভুল ধারণা যাচাই' });
      if (accepted.length >= count) break;
    }
    return accepted;
  } catch (error) {
    console.warn('AI retake generation rejected; using database fallback:', error.message);
    return [];
  }
}

// ─── 6.2 FULL CHAPTER ADAPTIVE RETAKE GENERATOR ──────────────────
app.get('/api/chapters/:id/retake', async (req, res) => {
  const chapterId = Number(req.params.id);
  if (!Number.isInteger(chapterId) || chapterId < 1) return res.status(400).json({ error: 'Invalid chapter id' });

  try {
    const noteRow = await dbGet(`SELECT * FROM chapter_living_notes WHERE chapter_id = ?`, [chapterId]);
    let priorityQIds = [];
    let targetSignals = {};
    if (noteRow) {
      try {
        const dangerTraps = JSON.parse(noteRow.danger_traps_json || '[]');
        const compTable = JSON.parse(noteRow.comparison_table_json || '[]');
        const unchart = JSON.parse(noteRow.uncharted_primers_json || '[]');
        priorityQIds = [
          ...dangerTraps.filter(t => t.isRepeat).map(t => t.questionId),
          ...dangerTraps.map(t => t.questionId),
          ...compTable.filter(c => !c.isResolved).map(c => c.questionId),
          ...unchart.map(u => u.questionId)
        ].filter((id, index, ids) => id && ids.indexOf(id) === index);
        targetSignals = {
          masteryPercent: noteRow.mastery_percent,
          repeatedTraps: dangerTraps.filter(t => t.isRepeat).slice(0, 5),
          unresolvedComparisons: compTable.filter(c => !c.isResolved).slice(0, 5),
          skippedTopics: unchart.slice(0, 5)
        };
      } catch (error) {
        console.warn('Could not parse chapter retake signals:', error.message);
      }
    }

    const placeholders = priorityQIds.length ? priorityQIds.map(() => '?').join(',') : '0';
    const rows = await dbAll(`
      SELECT q.id, q.chapter_id, q.topic_bn, q.topic_en, q.text_bn, q.options_json,
             q.correct_index, q.explanation_bn, q.trap_hint_bn, c.name_bn as chapter_name, c.name_en as chapter_name_en, c.paper
      FROM questions q JOIN chapters c ON q.chapter_id = c.id
      WHERE q.chapter_id = ? AND ${AI_OK}
      ORDER BY CASE WHEN q.id IN (${placeholders}) THEN 0 ELSE 1 END, RANDOM()
      LIMIT 8
    `, [chapterId, ...priorityQIds]);
    if (!rows.length) return res.json({ chapterId, isAdaptiveRetake: true, generatedCount: 0, questions: [] });

    const generated = await generateValidatedRetakeQuestions({
      chapterId,
      chapterName: rows[0].chapter_name_en || rows[0].chapter_name,
      sourceQuestions: rows.slice(0, 5),
      targetSignals,
      count: Math.min(5, rows.length)
    });
    const fallback = formatQuestions(rows).map(question => ({ ...question, adaptiveReason: 'আগের দুর্বল প্রশ্নের নিরাপদ ডেটাবেস রিভিশন' }));
    const questions = [...generated, ...fallback].slice(0, 10);
    res.json({
      chapterId,
      isAdaptiveRetake: true,
      generatedCount: generated.length,
      usedFallback: generated.length === 0,
      version: noteRow ? noteRow.version : 1,
      examsCount: noteRow ? noteRow.exams_count : 0,
      targetedWeakSpotsCount: priorityQIds.length,
      questions
    });
  } catch (error) {
    console.error('Adaptive retake generation failed:', error);
    res.status(500).json({ error: error.message });
  }
});

// ─── 6.3 LEGACY ITEM-LEVEL NOTES API ─────────────────────────────
app.get('/api/notes', (req, res) => {
  const { session_id, chapter_id, paper, pattern_type } = req.query;
  let sql = `
    SELECT sn.id, sn.user_id, sn.session_id, sn.chapter_id, sn.topic_name, sn.pattern_type,
           sn.confused_options_json, sn.note_content_json, sn.version, sn.exams_count,
           sn.mastery_percent, sn.is_resolved, sn.updated_at,
           c.name_bn as chapter_name, c.paper, c.chapter_no
    FROM study_notes sn
    LEFT JOIN chapters c ON sn.chapter_id = c.id
    WHERE 1=1
  `;
  const params = [];
  if (session_id) {
    sql += ` AND sn.session_id = ? `;
    params.push(session_id);
  }
  if (chapter_id) {
    sql += ` AND sn.chapter_id = ? `;
    params.push(chapter_id);
  }
  if (paper) {
    sql += ` AND c.paper = ? `;
    params.push(paper);
  }
  if (pattern_type) {
    sql += ` AND sn.pattern_type = ? `;
    params.push(pattern_type);
  }
  sql += ` ORDER BY sn.id DESC `;

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const notes = rows.map(r => ({
      id: r.id,
      sessionId: r.session_id,
      chapterId: r.chapter_id,
      chapterName: r.chapter_name || 'Biology General',
      paper: r.paper || '1st_paper',
      chapterNo: r.chapter_no || 0,
      topicName: r.topic_name,
      patternType: r.pattern_type,
      confusedOptions: JSON.parse(r.confused_options_json || '[]'),
      content: JSON.parse(r.note_content_json || '{}'),
      version: r.version,
      examsCount: r.exams_count,
      masteryPercent: r.mastery_percent,
      isResolved: r.is_resolved === 1,
      updatedAt: r.updated_at
    }));

    res.json({ notes });
  });
});

// ─── 7. ADAPTIVE RETAKE GENERATOR & MASTERY UPDATE ───────────────
app.post('/api/notes/:id/retake', async (req, res) => {
  const noteId = Number(req.params.id);
  try {
    const noteRow = await dbGet(`SELECT * FROM study_notes WHERE id = ?`, [noteId]);
    if (!noteRow) return res.status(404).json({ error: 'Note not found' });
    const content = JSON.parse(noteRow.note_content_json || '{}');
    const confusedOpts = JSON.parse(noteRow.confused_options_json || '[]');
    const chapterId = noteRow.chapter_id;
    if (!chapterId) return res.status(400).json({ error: 'This note is not linked to a chapter' });
    const triggerQId = Number(content.questionId || 0);
    const qRows = await dbAll(`
      SELECT q.id, q.chapter_id, q.topic_bn, q.topic_en, q.text_bn, q.options_json,
             q.correct_index, q.explanation_bn, q.trap_hint_bn, c.name_bn as chapter_name, c.name_en as chapter_name_en, c.paper
      FROM questions q JOIN chapters c ON q.chapter_id = c.id
      WHERE q.chapter_id = ? AND ${AI_OK}
      ORDER BY CASE WHEN q.id = ? THEN 0 ELSE 1 END, RANDOM() LIMIT 5
    `, [chapterId, triggerQId]);
    const generated = await generateValidatedRetakeQuestions({
      chapterId,
      chapterName: qRows[0]?.chapter_name_en || qRows[0]?.chapter_name,
      sourceQuestions: qRows,
      targetSignals: { topic: noteRow.topic_name, confusedOptions: confusedOpts, noteContent: content },
      count: Math.min(5, qRows.length)
    });
    const fallback = formatQuestions(qRows).map(question => ({ ...question, targetNoteId: noteId, isAdaptiveRetake: true, adaptiveReason: 'আগের নোটের নিরাপদ ডেটাবেস রিভিশন' }));
    const retakeQuestions = [...generated, ...fallback].slice(0, 5).map(question => ({ ...question, targetNoteId: noteId, isAdaptiveRetake: true }));
    res.json({
      noteId,
      topic: noteRow.topic_name,
      version: noteRow.version,
      confusedOptions: confusedOpts,
      generatedCount: generated.length,
      usedFallback: generated.length === 0,
      questions: retakeQuestions
    });
  } catch (error) {
    console.error('Item note AI retake generation failed:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/notes/:id/retake/complete', (req, res) => {
  const noteId = req.params.id;
  const { isPassedWithConfidence } = req.body;

  db.get(`SELECT * FROM study_notes WHERE id = ?`, [noteId], (err, note) => {
    if (err || !note) return res.status(404).json({ error: 'Note not found' });

    const newVersion = note.version + 1;
    const newExamsCount = note.exams_count + 1;
    const newMastery = isPassedWithConfidence ? Math.min(100, note.mastery_percent + 25) : note.mastery_percent;
    const isResolved = newMastery >= 80 ? 1 : 0;

    db.run(`
      UPDATE study_notes
      SET version = ?, exams_count = ?, mastery_percent = ?, is_resolved = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [newVersion, newExamsCount, newMastery, isResolved, noteId], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        success: true,
        noteId,
        version: newVersion,
        examsCount: newExamsCount,
        masteryPercent: newMastery,
        isResolved: isResolved === 1
      });
    });
  });
});

// ─── AI MCQ GENERATOR ───────────────────────────────────────────────
// POST /api/mcq/generate  { chapter_id?: number, topic?: string }
// Returns one AI-generated question in the same shape as /api/questions.
// Backends (set MCQ_BACKEND in .env):
//   llm   (default) – hosted Qwen via callQwen() (Groq free tier or DashScope)
//   local – your fine-tuned TigerLLM LoRA served by model_server/
// NOTE: model output is NOT fact-checked. Treat it as a practice/draft question.
const { buildPrompt, parseLlmMcq, shuffleMcq } = require('./mcqLlm');
const MCQ_BACKEND = (process.env.MCQ_BACKEND || 'llm').toLowerCase();
const MODEL_SERVER_URL = process.env.MODEL_SERVER_URL || 'http://127.0.0.1:8000';

function getChapterExamples(chapterId, n = 3) {
  return new Promise((resolve) => {
    if (!chapterId) return resolve([]);
    db.all(
      'SELECT text_bn, options_json, correct_index FROM questions WHERE chapter_id = ? ORDER BY RANDOM() LIMIT ?',
      [chapterId, n],
      (err, rows) => {
        if (err || !rows) return resolve([]);
        try {
          resolve(rows.map(r => ({ text: r.text_bn, options: JSON.parse(r.options_json), correct: r.correct_index })));
        } catch (e) { resolve([]); }
      }
    );
  });
}

async function generateWithLlm(topicText, chapter) {
  const examples = await getChapterExamples(chapter && chapter.id);
  const prompt = buildPrompt(topicText, chapter && chapter.name_bn, examples);
  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await callQwen(prompt);
    const parsed = parseLlmMcq(raw);
    if (parsed) return shuffleMcq(parsed);
  }
  return null;
}

async function generateWithLocalModel(topicText) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 120000);
  try {
    const r = await fetch(`${MODEL_SERVER_URL}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: topicText }),
      signal: ctrl.signal
    });
    if (!r.ok) throw new Error(`model server responded ${r.status}`);
    const data = await r.json();
    return data.ok && data.question ? data.question : null;
  } finally {
    clearTimeout(timer);
  }
}

app.post('/api/mcq/generate', (req, res) => {
  const { chapter_id, topic } = req.body || {};

  const run = async (chapter) => {
    const topicText = (topic && String(topic).trim()) || (chapter && chapter.name_bn) || '';
    if (!topicText) {
      return res.status(400).json({ error: 'Provide chapter_id or topic' });
    }
    try {
      const q = MCQ_BACKEND === 'local'
        ? await generateWithLocalModel(topicText)
        : await generateWithLlm(topicText, chapter);
      if (!q) {
        return res.status(502).json({ error: 'The model did not return a valid MCQ. Try again.' });
      }
      return res.json({
        question: {
          id: null,
          ai: true,
          chapterId: chapter ? chapter.id : null,
          chapterName: chapter ? chapter.name_bn : null,
          paper: chapter ? chapter.paper : null,
          topicBn: topicText,
          topicEn: chapter ? chapter.name_en : null,
          text: q.text,
          options: q.options,
          correct: q.correct,
          explanation: q.explanation || '',
          trap: ''
        }
      });
    } catch (err) {
      console.error(`MCQ generation (${MCQ_BACKEND}) error:`, err.message);
      const hint = MCQ_BACKEND === 'local'
        ? 'AI model server is not reachable. Start the Colab server cell and check MODEL_SERVER_URL in .env'
        : 'AI request failed. Check GROQ_API_KEY (or QWEN_API_KEY) in .env, or wait a minute if you hit a rate limit.';
      return res.status(503).json({ error: hint });
    }
  };

  if (chapter_id) {
    db.get('SELECT id, paper, name_bn, name_en FROM chapters WHERE id = ?', [chapter_id], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row && !(topic && String(topic).trim())) {
        return res.status(404).json({ error: 'Chapter not found' });
      }
      run(row || null);
    });
  } else {
    run(null);
  }
});

// ─── AI QUESTION BANK: generate -> review -> appear in normal exams ─────
// New AI questions are stored with source='ai-local'/'ai-llm', reviewed=0 and are
// hidden from exams until approved (see ai-review.html).
const normText = (t) => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase();

function validateMcqBody(b) {
  const text = typeof b.text === 'string' ? b.text.trim() : '';
  const options = Array.isArray(b.options) ? b.options.map(o => String(o).trim()) : [];
  const correct = Number(b.correct);
  if (!text) return { error: 'Question text is empty' };
  if (options.length !== 4 || options.some(o => !o)) return { error: 'Exactly 4 non-empty options required' };
  if (new Set(options).size !== 4) return { error: 'Options must be different from each other' };
  if (!Number.isInteger(correct) || correct < 0 || correct > 3) return { error: 'correct must be 0-3' };
  return { text, options, correct, explanation: typeof b.explanation === 'string' ? b.explanation.trim() : '' };
}

// POST /api/mcq/bulk-generate { chapter_id, count (1-10), topic?, backend?: 'local'|'llm' }
app.post('/api/mcq/bulk-generate', async (req, res) => {
  const { chapter_id, topic } = req.body || {};
  const count = Math.max(1, Math.min(parseInt(req.body && req.body.count) || 5, 10));
  const backend = ((req.body && req.body.backend) || 'local').toLowerCase();
  if (!chapter_id) return res.status(400).json({ error: 'chapter_id is required' });
  try {
    const chapter = await dbGet('SELECT id, paper, name_bn, name_en FROM chapters WHERE id = ?', [chapter_id]);
    if (!chapter) return res.status(404).json({ error: 'Chapter not found' });
    const topicText = (topic && String(topic).trim()) || chapter.name_bn;
    const existing = new Set((await dbAll('SELECT text_bn FROM questions WHERE chapter_id = ?', [chapter.id])).map(r => normText(r.text_bn)));

    const ids = [];
    let skipped = 0, failed = 0, lastError = null;
    for (let i = 0; i < count; i++) {
      let q = null;
      try {
        q = backend === 'llm' ? await generateWithLlm(topicText, chapter) : await generateWithLocalModel(topicText);
      } catch (e) {
        lastError = e.message;
        break;                      // server unreachable -> stop early
      }
      if (!q) { failed++; continue; }
      if (backend !== 'llm') q = shuffleMcq(q);
      const key = normText(q.text);
      if (existing.has(key)) { skipped++; continue; }
      existing.add(key);
      const r = await dbRun(
        `INSERT INTO questions (chapter_id, topic_bn, topic_en, text_bn, options_json, correct_index, explanation_bn, trap_hint_bn, source, reviewed)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [chapter.id, topicText, chapter.name_en || null, q.text, JSON.stringify(q.options), q.correct,
         q.explanation || '', '', backend === 'llm' ? 'ai-llm' : 'ai-local']
      );
      ids.push(r.lastID);
    }
    if (ids.length === 0 && lastError) {
      return res.status(503).json({ error: 'AI model server is not reachable (' + lastError + ')' });
    }
    res.json({ requested: count, inserted: ids.length, skippedDuplicates: skipped, failed, ids });
  } catch (err) {
    console.error('bulk-generate error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mcq/pending?chapter_id=  -> AI questions waiting for review
app.get('/api/mcq/pending', async (req, res) => {
  try {
    const params = [];
    let where = "q.source != 'human' AND q.reviewed = 0";
    if (req.query.chapter_id) { where += ' AND q.chapter_id = ?'; params.push(req.query.chapter_id); }
    const rows = await dbAll(
      `SELECT q.id, q.chapter_id, q.topic_bn, q.text_bn, q.options_json, q.correct_index, q.explanation_bn, q.source, c.name_bn AS chapter_name
       FROM questions q JOIN chapters c ON q.chapter_id = c.id WHERE ${where} ORDER BY q.id DESC LIMIT 100`, params);
    res.json({ questions: rows.map(r => ({
      id: r.id, chapterId: r.chapter_id, chapterName: r.chapter_name, topicBn: r.topic_bn, source: r.source,
      text: r.text_bn, options: JSON.parse(r.options_json), correct: r.correct_index, explanation: r.explanation_bn || ''
    })) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/mcq/:id { text, options[4], correct, explanation, approve?: true }  (AI questions only)
app.put('/api/mcq/:id', async (req, res) => {
  const v = validateMcqBody(req.body || {});
  if (v.error) return res.status(400).json({ error: v.error });
  try {
    const r = await dbRun(
      `UPDATE questions SET text_bn = ?, options_json = ?, correct_index = ?, explanation_bn = ?, reviewed = CASE WHEN ? THEN 1 ELSE reviewed END
       WHERE id = ? AND source != 'human'`,
      [v.text, JSON.stringify(v.options), v.correct, v.explanation, req.body.approve ? 1 : 0, req.params.id]);
    if (!r.changes) return res.status(404).json({ error: 'AI question not found' });
    res.json({ success: true, approved: !!req.body.approve });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/mcq/:id  (only unreviewed AI questions)
app.delete('/api/mcq/:id', async (req, res) => {
  try {
    const r = await dbRun("DELETE FROM questions WHERE id = ? AND source != 'human' AND reviewed = 0", [req.params.id]);
    if (!r.changes) return res.status(404).json({ error: 'Unreviewed AI question not found' });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`AdmitIQ Medical Admission Platform running on port ${PORT}`);
});
