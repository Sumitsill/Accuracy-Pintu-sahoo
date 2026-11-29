export type JeeAdvPaperType = "Paper 1" | "Paper 2";

export type JeeAdvQuestionType =
  | "MCQ"
  | "MSQ"
  | "Numerical"
  | "MatchList"
  | "ParagraphNumerical";

export interface JeeAdvSectionSpec {
  sectionNumber: 1 | 2 | 3 | 4;
  sectionName: string;
  shortLabel: string;
  questionType: JeeAdvQuestionType;
  questionsPerSubject: number;
  marksPerQuestion: number;
  negativeMarks: number;
  totalMarksPerSubject: number;
  markingDescription: string;
}

export const JEE_ADVANCED_2026_PATTERN: Record<JeeAdvPaperType, {
  paper: JeeAdvPaperType;
  totalQuestionsPerSubject: number;
  maxMarksPerSubject: number;
  sections: JeeAdvSectionSpec[];
}> = {
  "Paper 1": {
    paper: "Paper 1",
    totalQuestionsPerSubject: 16,
    maxMarksPerSubject: 60,
    sections: [
      {
        sectionNumber: 1,
        sectionName: "Section 1: Single Correct MCQ",
        shortLabel: "MCQ – Single Correct Option",
        questionType: "MCQ",
        questionsPerSubject: 4,
        marksPerQuestion: 3,
        negativeMarks: 1,
        totalMarksPerSubject: 12,
        markingDescription: "+3 Correct | -1 Incorrect | 0 Unattempted"
      },
      {
        sectionNumber: 2,
        sectionName: "Section 2: One or More Correct (MSQ)",
        shortLabel: "MCQ – One or More Correct Options (MSQ)",
        questionType: "MSQ",
        questionsPerSubject: 4,
        marksPerQuestion: 4,
        negativeMarks: 1,
        totalMarksPerSubject: 16,
        markingDescription: "+4 All | +3 (3/4) | +2 (2) | +1 (1) | -1 Incorrect"
      },
      {
        sectionNumber: 3,
        sectionName: "Section 3: Numerical Value",
        shortLabel: "Numerical Value Type",
        questionType: "Numerical",
        questionsPerSubject: 4,
        marksPerQuestion: 4,
        negativeMarks: 0,
        totalMarksPerSubject: 16,
        markingDescription: "+4 Correct | 0 Incorrect (No Negative Marking)"
      },
      {
        sectionNumber: 4,
        sectionName: "Section 4: Match the List",
        shortLabel: "Match the List",
        questionType: "MatchList",
        questionsPerSubject: 4,
        marksPerQuestion: 4,
        negativeMarks: 1,
        totalMarksPerSubject: 16,
        markingDescription: "+4 Correct | -1 Incorrect | 0 Unattempted"
      }
    ]
  },
  "Paper 2": {
    paper: "Paper 2",
    totalQuestionsPerSubject: 18,
    maxMarksPerSubject: 60,
    sections: [
      {
        sectionNumber: 1,
        sectionName: "Section 1: Single Correct MCQ",
        shortLabel: "MCQ – Single Correct Option",
        questionType: "MCQ",
        questionsPerSubject: 4,
        marksPerQuestion: 3,
        negativeMarks: 1,
        totalMarksPerSubject: 12,
        markingDescription: "+3 Correct | -1 Incorrect | 0 Unattempted"
      },
      {
        sectionNumber: 2,
        sectionName: "Section 2: One or More Correct (MSQ)",
        shortLabel: "MSQ – One or More Correct Options",
        questionType: "MSQ",
        questionsPerSubject: 5,
        marksPerQuestion: 4,
        negativeMarks: 1,
        totalMarksPerSubject: 20,
        markingDescription: "+4 All | +3 (3/4) | +2 (2) | +1 (1) | -1 Incorrect"
      },
      {
        sectionNumber: 3,
        sectionName: "Section 3: Numerical Value",
        shortLabel: "Numerical Value Type",
        questionType: "Numerical",
        questionsPerSubject: 5,
        marksPerQuestion: 4,
        negativeMarks: 0,
        totalMarksPerSubject: 20,
        markingDescription: "+4 Correct | 0 Incorrect (No Negative Marking)"
      },
      {
        sectionNumber: 4,
        sectionName: "Section 4: Paragraph - Numerical Value",
        shortLabel: "Paragraph – Numerical Value Type",
        questionType: "ParagraphNumerical",
        questionsPerSubject: 4,
        marksPerQuestion: 2,
        negativeMarks: 0,
        totalMarksPerSubject: 8,
        markingDescription: "+2 Correct | 0 Incorrect (No Negative Marking)"
      }
    ]
  }
};

/**
 * Normalize an incoming JSON question type or section hint to a canonical JEE Advanced section number (1..4).
 * Returns null if no clear JEE Advanced type/section hint is present.
 */
export function detectJeeAdvSectionNumber(
  rawType?: string,
  rawSection?: string,
  paper: JeeAdvPaperType = "Paper 1"
): 1 | 2 | 3 | 4 | null {
  const t = String(rawType || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const s = String(rawSection || "").toLowerCase();

  // Direct type matching
  if (t.includes("paragraph") || t.includes("comprehension") || s.includes("paragraph") || s.includes("section 4") && paper === "Paper 2") {
    return 4;
  }
  if (t.includes("match") || s.includes("match") || (s.includes("section 4") && paper === "Paper 1")) {
    return 4;
  }
  if (t === "msq" || t.includes("morethanone") || t.includes("oneormore") || t.includes("multiplecorrect") || t.includes("multicorrect") || s.includes("msq") || s.includes("one or more") || s.includes("section 2")) {
    return 2;
  }
  if (t.includes("numeric") || t.includes("integer") || t.includes("decimal") || s.includes("numerical") || s.includes("section 3")) {
    return 3;
  }
  if (t === "singlecorrect" || t === "scq" || s.includes("single correct") || s.includes("section 1")) {
    return 1;
  }

  return null;
}

/**
 * Normalize correct answer representation across Single MCQ, MSQ, Numerical, Match the List, and Paragraph Numerical.
 */
export function normalizeJeeAdvCorrectAnswer(rawQ: any, qType: string): string {
  const rawVal =
    rawQ.correctOption ??
    rawQ.correctOptions ??
    rawQ.correctAnswer ??
    rawQ.numericalAnswer ??
    rawQ.answer ??
    "";

  if (qType === "Numerical" || qType === "ParagraphNumerical") {
    if (Array.isArray(rawVal)) {
      return rawVal.length > 0 ? String(rawVal[0]).trim() : "";
    }
    return String(rawVal).trim();
  }

  if (qType === "MSQ") {
    let letters: string[] = [];
    if (Array.isArray(rawVal)) {
      letters = rawVal.map((x) => String(x).trim().toUpperCase());
    } else {
      const str = String(rawVal).toUpperCase().replace(/[^A-D]/g, "");
      letters = str.split("");
    }
    const uniqueSorted = Array.from(new Set(letters.filter((l) => ["A", "B", "C", "D"].includes(l)))).sort();
    return uniqueSorted.join(",");
  }

  // Single Correct MCQ / MatchList
  const singleStr = Array.isArray(rawVal) ? String(rawVal[0] || "") : String(rawVal || "");
  const clean = singleStr.trim().toUpperCase();
  return ["A", "B", "C", "D"].includes(clean) ? clean : clean.replace(/[^A-D]/g, "").slice(0, 1);
}

/**
 * Format raw JSON question text, automatically appending paragraph/passage or Match the List tables if provided separately in JSON.
 */
export function formatJeeAdvQuestionText(rawQ: any): string {
  let text = String(rawQ.questionText || rawQ.text || rawQ.question || "").trim();

  const paragraph = rawQ.paragraph || rawQ.paragraphText || rawQ.passage || rawQ.comprehension;
  if (paragraph && !text.includes(String(paragraph).trim().slice(0, 30))) {
    text = `Paragraph:\n${String(paragraph).trim()}\n\nQuestion:\n${text}`;
  }

  if (rawQ.list1 && rawQ.list2 && typeof rawQ.list1 === "object" && typeof rawQ.list2 === "object") {
    const list1Lines = Object.entries(rawQ.list1).map(([k, v]) => `(${k}) ${v}`).join("\n");
    const list2Lines = Object.entries(rawQ.list2).map(([k, v]) => `(${k}) ${v}`).join("\n");
    if (list1Lines && !text.includes(list1Lines.slice(0, 20))) {
      text = `${text}\n\nList-I:\n${list1Lines}\n\nList-II:\n${list2Lines}`;
    }
  }

  return text;
}

/**
 * Enforces the strict JEE Advanced 2026 Paper 1 or Paper 2 format & order on a list of questions.
 * - Groups by subject (preserving subject order).
 * - If questions carry JEE Advanced type/section metadata (e.g., MSQ, Numerical, MatchList, ParagraphNumerical),
 *   sorts them per subject strictly into Section 1 -> Section 2 -> Section 3 -> Section 4 order.
 * - If questions are untagged/generic, assigns Section 1..4 strictly by positional slot order
 *   (Paper 1: 4, 4, 4, 4; Paper 2: 4, 5, 5, 4 per subject).
 * - Forces canonical section names, question types, marks, and negativeMarks, and renumbers 1..N sequentially.
 */
export function enforceJeeAdvancedOrder<T extends Record<string, any>>(
  questions: T[],
  paper: JeeAdvPaperType
): (T & {
  questionNumber: number;
  section: string;
  questionType: JeeAdvQuestionType;
  marks: number;
  negativeMarks: number;
  correctOption: string;
})[] {
  const pattern = JEE_ADVANCED_2026_PATTERN[paper];
  const specs = pattern.sections;

  // Preserve subject encounter order
  const subjectOrder: string[] = [];
  const bySubject: Record<string, T[]> = {};

  questions.forEach((q) => {
    const sub = String(q.subject || "Physics").trim() || "Physics";
    if (!bySubject[sub]) {
      bySubject[sub] = [];
      subjectOrder.push(sub);
    }
    bySubject[sub].push(q);
  });

  const orderedResult: any[] = [];
  let runningQNum = 1;

  subjectOrder.forEach((sub) => {
    const group = bySubject[sub];

    // Check if the group already carries explicit JEE Advanced section/type metadata beyond default MCQ
    const detectedNums = group.map((q) =>
      detectJeeAdvSectionNumber(q.questionType || q.type, q.section, paper)
    );
    const hasExplicitJeeAdvMetadata = detectedNums.some((n) => n !== null && n !== 1);

    let orderedGroup: { q: T; spec: JeeAdvSectionSpec }[] = [];

    if (hasExplicitJeeAdvMetadata) {
      // Sort strictly into Section 1 -> Section 2 -> Section 3 -> Section 4 order,
      // preserving relative order inside each section.
      const buckets: Record<1 | 2 | 3 | 4, T[]> = { 1: [], 2: [], 3: [], 4: [] };

      group.forEach((q, idx) => {
        let secNum = detectJeeAdvSectionNumber(q.questionType || q.type, q.section, paper);
        if (!secNum) {
          // Positional fallback if a single item is missing metadata
          secNum = getPositionalSectionNumber(idx, paper);
        }
        buckets[secNum].push(q);
      });

      ([1, 2, 3, 4] as const).forEach((secNum) => {
        const spec = specs[secNum - 1];
        buckets[secNum].forEach((q) => {
          orderedGroup.push({ q, spec });
        });
      });
    } else {
      // Positional slot enforcement strictly in order: Section 1 -> 2 -> 3 -> 4
      group.forEach((q, idx) => {
        const secNum = getPositionalSectionNumber(idx, paper);
        const spec = specs[secNum - 1];
        orderedGroup.push({ q, spec });
      });
    }

    orderedGroup.forEach(({ q, spec }) => {
      const normalizedCorrect = normalizeJeeAdvCorrectAnswer(q, spec.questionType);
      const formattedText = formatJeeAdvQuestionText(q);
      const isNumericalType =
        spec.questionType === "Numerical" || spec.questionType === "ParagraphNumerical";

      orderedResult.push({
        ...q,
        subject: sub,
        questionNumber: runningQNum++,
        questionText: formattedText,
        section: spec.sectionName,
        questionType: spec.questionType,
        marks: spec.marksPerQuestion,
        negativeMarks: spec.negativeMarks,
        correctOption: normalizedCorrect,
        options: isNumericalType
          ? { A: "", B: "", C: "", D: "" }
          : {
              A: q.options?.A || "",
              B: q.options?.B || "",
              C: q.options?.C || "",
              D: q.options?.D || ""
            }
      });
    });
  });

  return orderedResult;
}

function getPositionalSectionNumber(idxInSubject: number, paper: JeeAdvPaperType): 1 | 2 | 3 | 4 {
  const specs = JEE_ADVANCED_2026_PATTERN[paper].sections;
  const c1 = specs[0].questionsPerSubject; // 4
  const c2 = c1 + specs[1].questionsPerSubject; // Paper 1: 8, Paper 2: 9
  const c3 = c2 + specs[2].questionsPerSubject; // Paper 1: 12, Paper 2: 14

  if (idxInSubject < c1) return 1;
  if (idxInSubject < c2) return 2;
  if (idxInSubject < c3) return 3;
  return 4;
}

/**
 * Infer Paper 1 or Paper 2 from JSON metadata or question count.
 */
export function inferJeeAdvPaperFromJson(json: any, count: number): JeeAdvPaperType | null {
  const rawPaper = String(json?.paper || json?.paperType || json?.paper_type || "").toLowerCase();
  if (rawPaper.includes("2")) return "Paper 2";
  if (rawPaper.includes("1")) return "Paper 1";

  const list = Array.isArray(json) ? json : json?.questions;
  if (Array.isArray(list)) {
    const hasParagraph = list.some((q: any) =>
      detectJeeAdvSectionNumber(q.questionType || q.type, q.section, "Paper 2") === 4 &&
      (String(q.questionType || q.type || "").toLowerCase().includes("paragraph") ||
        String(q.section || "").toLowerCase().includes("paragraph") ||
        Boolean(q.paragraph || q.paragraphText))
    );
    if (hasParagraph) return "Paper 2";

    const hasMatch = list.some((q: any) =>
      String(q.questionType || q.type || "").toLowerCase().includes("match") ||
      String(q.section || "").toLowerCase().includes("match")
    );
    if (hasMatch) return "Paper 1";
  }

  if (count === 18 || count === 54) return "Paper 2";
  if (count === 16 || count === 48) return "Paper 1";
  return null;
}

/**
 * Evaluate JEE Advanced 2026 MSQ partial marking:
 * - All correct options selected -> +4
 * - 3 correct selected when 4 are correct -> +3
 * - 2 correct selected (when >=3 are correct) -> +2
 * - 1 correct selected (when >=2 are correct) -> +1
 * - Any incorrect option selected -> -1
 * - Unattempted -> 0
 */
export function evaluateMsqScore(
  selectedOptionIds: string[],
  options: { id: string; is_correct: boolean }[],
  maxMarks = 4,
  negativeMarks = 1
): { earnedMarks: number; isFullCorrect: boolean; isIncorrect: boolean } {
  if (!selectedOptionIds || selectedOptionIds.length === 0) {
    return { earnedMarks: 0, isFullCorrect: false, isIncorrect: false };
  }

  const correctIds = options.filter((o) => o.is_correct).map((o) => o.id);
  const selectedSet = new Set(selectedOptionIds);

  // Check if any wrong option was selected
  for (const id of Array.from(selectedSet)) {
    if (!correctIds.includes(id)) {
      return { earnedMarks: -negativeMarks, isFullCorrect: false, isIncorrect: true };
    }
  }

  // All selected options are valid correct options
  const totalCorrect = correctIds.length;
  const matchedCount = selectedSet.size;

  if (totalCorrect > 0 && matchedCount === totalCorrect) {
    return { earnedMarks: maxMarks, isFullCorrect: true, isIncorrect: false };
  }
  if (totalCorrect === 4 && matchedCount === 3) {
    return { earnedMarks: 3, isFullCorrect: false, isIncorrect: false };
  }
  if (totalCorrect >= 3 && matchedCount === 2) {
    return { earnedMarks: 2, isFullCorrect: false, isIncorrect: false };
  }
  if (totalCorrect >= 2 && matchedCount === 1) {
    return { earnedMarks: 1, isFullCorrect: false, isIncorrect: false };
  }

  return { earnedMarks: 0, isFullCorrect: false, isIncorrect: true };
}

/**
 * Compare numerical value responses accurately (supports integer and decimal tolerance).
 */
export function isNumericalAnswerCorrect(studentResponse: string, correctAnswer: string): boolean {
  const sTrim = String(studentResponse || "").trim();
  const cTrim = String(correctAnswer || "").trim();
  if (!sTrim || !cTrim) return false;

  // Support multiple acceptable comma-separated or range values if needed, e.g. "2.5" or "2.50"
  const sNum = Number(sTrim);
  const cNum = Number(cTrim);

  if (!Number.isNaN(sNum) && !Number.isNaN(cNum)) {
    return Math.abs(sNum - cNum) <= 0.01;
  }

  return sTrim.toLowerCase() === cTrim.toLowerCase();
}

/**
 * Generate a sample JSON payload for JEE Advanced Paper 1 or Paper 2.
 */
export function buildJeeAdvSampleJson(paper: JeeAdvPaperType) {
  const pattern = JEE_ADVANCED_2026_PATTERN[paper];
  const questions: any[] = [];
  let qNum = 1;

  pattern.sections.forEach((sec) => {
    for (let i = 1; i <= sec.questionsPerSubject; i++) {
      if (sec.questionType === "MCQ") {
        questions.push({
          questionNumber: qNum++,
          subject: "Physics",
          section: sec.sectionName,
          questionType: "MCQ",
          questionText: `[Section 1 - Single Correct] Sample question ${i}`,
          options: { A: "Option A", B: "Option B", C: "Option C", D: "Option D" },
          correctOption: "A",
          marks: sec.marksPerQuestion,
          negativeMarks: sec.negativeMarks,
          explanation: "Step-by-step solution..."
        });
      } else if (sec.questionType === "MSQ") {
        questions.push({
          questionNumber: qNum++,
          subject: "Physics",
          section: sec.sectionName,
          questionType: "MSQ",
          questionText: `[Section 2 - One or More Correct] Sample MSQ ${i}`,
          options: { A: "Statement A", B: "Statement B", C: "Statement C", D: "Statement D" },
          correctOptions: ["A", "C"],
          marks: sec.marksPerQuestion,
          negativeMarks: sec.negativeMarks,
          explanation: "Both A and C satisfy the equation..."
        });
      } else if (sec.questionType === "Numerical") {
        questions.push({
          questionNumber: qNum++,
          subject: "Physics",
          section: sec.sectionName,
          questionType: "Numerical",
          questionText: `[Section 3 - Numerical Value] Find the value of x (sample ${i}).`,
          correctAnswer: "4.5",
          marks: sec.marksPerQuestion,
          negativeMarks: sec.negativeMarks,
          explanation: "Solving gives x = 4.5"
        });
      } else if (sec.questionType === "MatchList") {
        questions.push({
          questionNumber: qNum++,
          subject: "Physics",
          section: sec.sectionName,
          questionType: "MatchList",
          questionText: `[Section 4 - Match the List] Match List-I with List-II (sample ${i}).\nList-I: P, Q, R, S\nList-II: 1, 2, 3, 4`,
          options: {
            A: "P->1, Q->2, R->3, S->4",
            B: "P->2, Q->1, R->4, S->3",
            C: "P->3, Q->4, R->1, S->2",
            D: "P->4, Q->3, R->2, S->1"
          },
          correctOption: "A",
          marks: sec.marksPerQuestion,
          negativeMarks: sec.negativeMarks,
          explanation: "Correct matching explanation..."
        });
      } else {
        questions.push({
          questionNumber: qNum++,
          subject: "Physics",
          section: sec.sectionName,
          questionType: "ParagraphNumerical",
          paragraph: "Read the following passage carefully and answer the numerical question.",
          questionText: `[Section 4 - Paragraph Numerical] Calculate the final magnitude (sample ${i}).`,
          correctAnswer: "12",
          marks: sec.marksPerQuestion,
          negativeMarks: sec.negativeMarks,
          explanation: "Using values from the passage gives 12."
        });
      }
    }
  });

  return {
    testTitle: `JEE Advanced 2026 - ${paper} (Physics)`,
    paper,
    examType: "JEE Advanced",
    questions
  };
}
