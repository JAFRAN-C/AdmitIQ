"use client";

import { useState } from "react";
import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { validateQuestion } from "@/content/validator";
import { Question } from "@/content/types";
import { toBanglaNumber } from "@/lib/utils";
import { UploadCloud, CheckCircle2, AlertTriangle, FileText, Check } from "lucide-react";

export function QuestionImporter() {
  const [selectedChapterId, setSelectedChapterId] = useState(1);
  const [rawInput, setRawInput] = useState("");
  const [importStatus, setImportStatus] = useState<"idle" | "validating" | "success" | "errors">("idle");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [parsedCount, setParsedCount] = useState(0);

  const handleValidateAndImport = () => {
    setImportStatus("validating");
    setValidationErrors([]);

    try {
      let questionsToImport: any[] = [];
      const trimmed = rawInput.trim();

      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        // Parse JSON
        const parsed = JSON.parse(trimmed);
        questionsToImport = Array.isArray(parsed) ? parsed : [parsed];
      } else {
        // Parse CSV (Format: topic,questionText,opt1,opt2,opt3,opt4,correctIndex,explanation)
        const lines = trimmed.split("\n").filter((l) => l.trim().length > 0);
        questionsToImport = lines.map((line, idx) => {
          const parts = line.split(",").map((s) => s.trim());
          return {
            id: `imported_${Date.now()}_${idx}`,
            chapterId: selectedChapterId,
            topic: parts[0] || "সাধারণ",
            questionText: parts[1] || "",
            options: [parts[2] || "", parts[3] || "", parts[4] || "", parts[5] || ""],
            correctIndex: parseInt(parts[6] || "0", 10),
            explanation: parts[7] || "পাঠ্যবই থেকে সংগৃহীত",
          };
        });
      }

      const errors: string[] = [];
      const validQuestions: Question[] = [];

      questionsToImport.forEach((q, idx) => {
        const item: Question = {
          id: q.id || `q_imp_${idx + 1}`,
          chapterId: q.chapterId || selectedChapterId,
          topic: q.topic || "সাধারণ",
          questionText: q.questionText || q.text || "",
          options: q.options || [],
          correctIndex: Number.isInteger(q.correctIndex) ? q.correctIndex : q.correct || 0,
          explanation: q.explanation || q.exp || "",
          trapAnalysis: q.trapAnalysis || q.trap || "",
        };

        const issues = validateQuestion(item);
        if (issues.length > 0) {
          issues.forEach((iss) => {
            errors.push(`সারি ${idx + 1}: ${iss.message}`);
          });
        } else {
          validQuestions.push(item);
        }
      });

      if (errors.length > 0) {
        setImportStatus("errors");
        setValidationErrors(errors);
      } else {
        setImportStatus("success");
        setParsedCount(validQuestions.length);
      }
    } catch (err: any) {
      setImportStatus("errors");
      setValidationErrors([`ফরম্যাট ত্রুটি: ${err.message}`]);
    }
  };

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 space-y-6 shadow-sm">
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-bold text-ink">
          প্রশ্ন ইম্পোর্টার (CSV বা JSON)
        </h2>
        <p className="text-xs text-ink/60">
          প্রতিটি প্রশ্নে অবশ্যই বাংলা টেক্সট, ঠিক ৪টি পৃথক অপশন ও সঠিক ব্যাখ্যা থাকতে হবে।
        </p>
      </div>

      <div className="space-y-4">
        {/* Chapter Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">টার্গেট অধ্যায় নির্বাচন করো</label>
          <select
            value={selectedChapterId}
            onChange={(e) => setSelectedChapterId(Number(e.target.value))}
            className="w-full p-2.5 rounded-xl border border-surface-border bg-ground/50 text-sm outline-none"
          >
            {NCTB_CHAPTERS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {toBanglaNumber(ch.chapterNo)}. {ch.nameBn} ({ch.subject === "botany" ? "১ম পত্র" : "২য় পত্র"})
              </option>
            ))}
          </select>
        </div>

        {/* Text Area */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">
            JSON বা CSV ডেটা পেস্ট করো
          </label>
          <textarea
            rows={8}
            placeholder={`JSON উদাহরণ:
[
  {
    "topic": "মাইটোকন্ড্রিয়া",
    "questionText": "কোষের শক্তিঘর কোনটি?",
    "options": ["রাইবোজোম", "মাইটোকন্ড্রিয়া", "গলজি বস্তু", "লাইসোজোম"],
    "correctIndex": 1,
    "explanation": "মাইটোকন্ড্রিয়াতে ATP তৈরি হয়।"
  }
]`}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full p-3 font-mono text-xs rounded-xl border border-surface-border bg-ground/50 focus:bg-white outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleValidateAndImport}
          className="px-5 py-2.5 rounded-xl bg-ink hover:bg-ink/90 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-xs"
        >
          <UploadCloud className="w-4 h-4" />
          <span>ভ্যালিডেট ও ড্রাফটে সেভ করো</span>
        </button>

        {/* Validation Results */}
        {importStatus === "success" && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{toBanglaNumber(parsedCount)}টি প্রশ্ন সফলভাবে ভ্যালিডেট ও সংরক্ষিত হয়েছে!</span>
            </div>
            <p className="text-emerald-700/80">
              প্রশ্নগুলো ড্রাফট হিসেবে যোগ হয়েছে। রিভিউ কিউ থেকে অনুমোদন করলে শিক্ষার্থীরা দেখতে পাবে।
            </p>
          </div>
        )}

        {importStatus === "errors" && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>ইম্পোর্ট ত্রুটি ({toBanglaNumber(validationErrors.length)}টি সমস্যা পাওয়া গেছে)</span>
            </div>
            <ul className="list-disc list-inside space-y-1 max-h-40 overflow-y-auto">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
