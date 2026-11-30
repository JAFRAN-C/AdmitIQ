import { Question, ValidationSummary, ContentIssue } from "./types";

export function validateQuestion(q: Question): ContentIssue[] {
  const issues: ContentIssue[] = [];

  if (!q.questionText || q.questionText.trim().length === 0) {
    issues.push({
      questionId: q.id,
      chapterId: q.chapterId,
      issueType: "empty_field",
      message: "Question text is empty",
    });
  }

  if (!Array.isArray(q.options) || q.options.length !== 4) {
    issues.push({
      questionId: q.id,
      chapterId: q.chapterId,
      issueType: "missing_options",
      message: `Expected 4 options, found ${q.options ? q.options.length : 0}`,
    });
  } else {
    // Check for empty options
    const hasEmpty = q.options.some((opt) => !opt || opt.trim().length === 0);
    if (hasEmpty) {
      issues.push({
        questionId: q.id,
        chapterId: q.chapterId,
        issueType: "empty_field",
        message: "One or more options are empty strings",
      });
    }

    // Check for duplicate options
    const uniqueOptions = new Set(q.options.map((opt) => opt.trim()));
    if (uniqueOptions.size !== 4) {
      issues.push({
        questionId: q.id,
        chapterId: q.chapterId,
        issueType: "duplicate_options",
        message: `Found duplicate options: ${q.options.join(", ")}`,
      });
    }
  }

  if (typeof q.correctIndex !== "number" || q.correctIndex < 0 || q.correctIndex > 3) {
    issues.push({
      questionId: q.id,
      chapterId: q.chapterId,
      issueType: "invalid_correct_index",
      message: `Correct index must be between 0 and 3, received ${q.correctIndex}`,
    });
  }

  if (!q.explanation || q.explanation.trim().length === 0) {
    issues.push({
      questionId: q.id,
      chapterId: q.chapterId,
      issueType: "empty_field",
      message: "Explanation is missing or empty",
    });
  }

  return issues;
}

export function validateQuestionBank(bank: Question[]): ValidationSummary {
  const allIssues: ContentIssue[] = [];
  let validCount = 0;

  for (const q of bank) {
    const issues = validateQuestion(q);
    if (issues.length === 0) {
      validCount++;
    } else {
      allIssues.push(...issues);
    }
  }

  return {
    totalQuestions: bank.length,
    validQuestions: validCount,
    hasErrors: allIssues.length > 0,
    issues: allIssues,
  };
}
