/**
 * Everything course-specific that isn't lesson content lives here.
 * A new course = edit this file + add modules under src/content/modules/.
 */
export const course = {
  /** Short course code shown above the app title, e.g. "CS 101". */
  code: "COURSE 101",
  /** App title in the sidebar and browser tab. */
  title: "Final exam prep",
  description: "Lessons and retrieval-practice quizzes for the final exam.",
  /** localStorage key. Change it per course so progress from different courses never mixes. */
  storageKey: "course101.progress.v1",
  /**
   * Question types the real exam uses. Mixed practice and AI quizzes use only these;
   * module quizzes can use more as learning tools. Empty = all types.
   */
  examTypes: [] as string[],
  /** Number of questions in a mixed-practice session. */
  practiceSize: 20,
  /** A question leaves Review after this many correct answers in a row. */
  learnedStreak: 2,
  /** Content rules enforced by `npm run validate` for modules with status "ready". */
  /** Optional AI tutor settings (the learner adds their own Claude API key in the app). */
  ai: {
    learnerProfile: "A university student preparing for the final exam; prefers understanding mechanisms over memorising lists.",
    analogyDomain: "everyday life",
    examNotes: "Multiple choice, select-all, matching, true/false, fill-in and one-sentence short answers.",
    language: "English",
  },
  rules: {
    minSections: 3,
    minQuestions: 12,
    maxQuestions: 18,
    /** At least this many different question types per module. */
    minQuestionTypes: 5,
    /** Minimum count per question type, e.g. one-sentence short answers. */
    minPerType: { short: 3 } as Partial<Record<string, number>>,
    /** Warn when a ready module has no figure. */
    requireVisual: true,
  },
} as const;
