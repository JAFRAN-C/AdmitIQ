# AdmitIQ

> Exams that understand how you think.

AdmitIQ is an intelligent exam platform that silently tracks student behavior—including response time, option switching, hesitation, and decision confidence—to generate a behavioral DNA report and personalized AI-powered study notes in Bengali.

## Features
- **Behavior Intelligence Tracking**: Tracks time per question, switch count, click sequence, and confidence.
- **DNA Report**: Categorizes performance into *Slow*, *Confused*, *Mastered*, and *Danger* (confidently wrong).
- **AI Study Notes Powered by Qwen**: Automatically generates concise Bengali study notes, comparison tables, memory tricks, and trap questions using Qwen.
- **Interactive UI**: Clean, responsive frontend with a cinematic intro animation.

## Getting Started

### 1. Install Dependencies
```bash
cd medha-out
npm install
```

### 2. Configure Environment Variables
Create a `.env` file inside `medha-out/`:
```env
GROQ_API_KEY=your_groq_api_key_here
MODEL=qwen/qwen3.8-27b
PORT=3000
```
*(Optionally, you can configure a direct Qwen / DashScope API key with `QWEN_API_KEY`)*

### 3. Run the Server
```bash
npm start
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

## Using the fine-tuned model (Qwen3-8B QLoRA) in the normal exam

**Questions** (generated ahead of time, reviewed, then served like any other question):
1. Start the Colab model server and set `MODEL_SERVER_URL` in `medha-out/.env`.
2. Open `http://localhost:3000/ai-review.html`, pick a chapter, click **তৈরি করুন** (up to 10 per click).
3. Fix spelling/facts, choose the correct option, click **সংরক্ষণ ও অনুমোদন**.
4. Approved questions are returned by `/api/questions`, the Surprise Quiz and the retake fallbacks, and flow through telemetry and notes like any other question.
   Unapproved AI questions never appear (set `AI_QUESTIONS_UNREVIEWED=1` only for testing).

API: `POST /api/mcq/bulk-generate`, `GET /api/mcq/pending`, `PUT /api/mcq/:id`, `DELETE /api/mcq/:id`.
These routes have no login check, like the rest of the app, so do not expose them publicly.

**Notes**: set `NOTES_BACKEND=local` to make `/api/notes/generate` use the model server's `/chat`
(base Qwen3-8B with the MCQ adapter switched off). It is slow on a free T4; on timeout the app
falls back to its built-in notes. Leave it unset to keep using the hosted Qwen API.

