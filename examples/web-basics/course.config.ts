export const course = {
  code: "WEB 101",
  title: "How the web works",
  description: "Sample course: what happens between typing a URL and seeing the page.",
  storageKey: "web101.progress.v1",
  practiceSize: 20,
  learnedStreak: 2,
  ai: {
    learnerProfile: "A first-year computer science student who prefers understanding how things work over memorising terms.",
    analogyDomain: "everyday life and video games",
    examNotes: "Multiple choice, select-all, matching, true/false, fill-in, one-sentence short answers, ordering, small calculations and spotting bugs in code.",
    language: "English",
  },
  rules: {
    minSections: 3,
    minQuestions: 12,
    maxQuestions: 18,
    minQuestionTypes: 5,
    minPerType: { short: 3 } as Partial<Record<string, number>>,
    requireVisual: true,
  },
} as const;
