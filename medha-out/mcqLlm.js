// Helpers for generating MCQs with a hosted LLM (Qwen via Groq/DashScope).
// Pure functions (no DB / network) so they are easy to test.

const LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function buildPrompt(topic, chapterName, examples) {
  const ex = (examples || []).map((e, i) => {
    const opts = e.options.map((o, j) => `${LABELS[j]}) ${o}`).join('\n');
    return `উদাহরণ ${i + 1}:\nপ্রশ্ন: ${e.text}\n${opts}\nসঠিক উত্তর: ${LABELS[e.correct]}`;
  }).join('\n\n');

  return `তুমি বাংলাদেশের এইচএসসি জীববিজ্ঞান ও মেডিকেল ভর্তি পরীক্ষার একজন অভিজ্ঞ প্রশ্নকারী।
নিচের টপিক থেকে মেডিকেল ভর্তি পরীক্ষার মানের একটি নতুন MCQ তৈরি করো।

অধ্যায়: ${chapterName || 'জীববিজ্ঞান'}
টপিক: ${topic}

নিয়ম:
- শুদ্ধ, প্রমিত বাংলা বানান ব্যবহার করো। পারিভাষিক শব্দ এইচএসসি পাঠ্যবইয়ের মতো লেখো।
- প্রশ্নটি এইচএসসি পাঠ্যবইয়ের তথ্যভিত্তিক হবে; অনুমাননির্ভর বা অস্পষ্ট হবে না।
- ঠিক চারটি আলাদা অপশন থাকবে; ভুল অপশনগুলো বিশ্বাসযোগ্য হবে (সাধারণ ভুল ধারণা থেকে)।
- ঠিক একটি অপশন সঠিক হবে।
- নিচের উদাহরণগুলো থেকে শুধু ধরন ও কাঠিন্য বুঝে নাও; হুবহু নকল করো না।

${ex ? ex + '\n\n' : ''}শুধু JSON আউটপুট দাও, অন্য কোনো লেখা নয়। ফরম্যাট:
{"text": "প্রশ্ন", "options": ["অপশন ১", "অপশন ২", "অপশন ৩", "অপশন ৪"], "correct": 0, "explanation": "এক-দুই বাক্যে সংক্ষিপ্ত ব্যাখ্যা"}
এখানে "correct" হলো সঠিক অপশনের ইনডেক্স (0 থেকে 3)।`;
}

// Parse and validate the model's reply. Returns {text, options, correct, explanation} or null.
function parseLlmMcq(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let s = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```(?:json)?/gi, '').trim();
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  let obj;
  try { obj = JSON.parse(s.slice(start, end + 1)); } catch (e) { return null; }

  const text = typeof obj.text === 'string' ? obj.text.trim() : '';
  const options = Array.isArray(obj.options) ? obj.options.map(o => String(o).trim()) : [];
  const correct = Number(obj.correct);
  if (!text || options.length !== 4 || options.some(o => !o)) return null;
  if (new Set(options).size !== 4) return null;
  if (!Number.isInteger(correct) || correct < 0 || correct > 3) return null;
  return { text, options, correct, explanation: typeof obj.explanation === 'string' ? obj.explanation.trim() : '' };
}

// Shuffle options so the correct answer is not always in the same position.
function shuffleMcq(q, rng = Math.random) {
  const idx = [0, 1, 2, 3];
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return { ...q, options: idx.map(i => q.options[i]), correct: idx.indexOf(q.correct) };
}

module.exports = { buildPrompt, parseLlmMcq, shuffleMcq };
