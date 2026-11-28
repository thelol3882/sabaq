import type { LessonSection } from "@/content/schema";
import { BlockTree, RetentionBars, Spacing, StudyLoop } from "./visuals/figures";

const REF = "Learning-design notes";

export const sections: LessonSection[] = [
  {
    id: "why-quizzing",
    title: "Why quizzing beats rereading",
    blocks: [
      { kind: "bigIdea", text: "Pulling an answer **out** of memory strengthens it far more than pushing the same text **in** again." },
      {
        kind: "prose",
        paragraphs: [
          "Rereading feels productive because the page becomes familiar, and familiarity is easy to mistake for knowing. On the exam there is no page, only recall.",
          "A quiz forces the exact act the exam needs. Getting it wrong is part of the method: a miss followed by feedback is one of the strongest learning events there is.",
        ],
      },
      {
        kind: "visual",
        title: "Recall a week later (shape of the classic result)",
        caption: "Illustrative numbers. The point is the direction: the harder-feeling method wins.",
        Component: RetentionBars,
      },
      {
        kind: "chain",
        title: "Why it works",
        ref: REF,
        steps: ["You try to recall", "Memory search effort", "The trace gets rebuilt and strengthened", "Next recall is faster"],
      },
      {
        kind: "analogy",
        title: "Gym, not museum",
        text: "Rereading is walking past the weights and looking at them. Quizzing is lifting them. Only one makes you stronger, and it's the one that feels heavy.",
      },
    ],
  },
  {
    id: "how-the-app-works",
    title: "How this app runs a session",
    blocks: [
      { kind: "visual", title: "The study loop", Component: StudyLoop },
      {
        kind: "keyPoints",
        title: "What happens to your answers",
        items: [
          "Every answer gets **instant feedback**: why it's right, and which trap the wrong option was.",
          "Missed questions come back **once at the end** of the session (second chance). Score counts first tries only.",
          "A question stays in **Review** until you get it right **twice in a row**.",
          "Short answers are **self-graded** against a checklist, the way a TA grades them.",
        ],
      },
      {
        kind: "table",
        title: "Pages",
        ref: REF,
        columns: ["Page", "Use it when"],
        rows: [
          ["Module", "First pass: read, then take its quiz"],
          ["Review", "Daily: only what you're still missing"],
          ["Mixed practice", "Exam rehearsal: questions shuffled across modules"],
        ],
      },
      {
        kind: "hooks",
        items: [
          { name: "Review", hook: "Like a **bug tracker**: tickets stay open until they pass twice." },
          { name: "Second chance", hook: "Like a **respawn** at the end of the level." },
        ],
      },
    ],
  },
  {
    id: "spacing-and-mixing",
    title: "Spacing and mixing",
    blocks: [
      { kind: "bigIdea", text: "Short sessions spread over days beat one long session, and **mixed** topics beat one topic at a time." },
      { kind: "visual", title: "A spacing plan for two weeks", Component: Spacing },
      {
        kind: "compare",
        title: "Blocked vs mixed practice",
        ref: REF,
        left: { label: "Blocked (AAA BBB)", points: ["Feels smooth", "You know which rule applies before reading", "Weak on the exam"] },
        right: { label: "Mixed (ABC BCA)", points: ["Feels harder", "You must first recognise the question type", "Matches the exam"] },
      },
      {
        kind: "traps",
        items: [
          { trap: "\"I got it right once, so I know it.\"", truth: "One correct answer can be luck or short-term memory; the app wants two in a row.", ref: REF },
          { trap: "\"Mixed practice is slower, so it's worse.\"", truth: "It feels slower **because** it trains choosing the method, which the exam requires.", ref: REF },
        ],
      },
      { kind: "visual", title: "How the content is organised", caption: "Every course follows this shape.", Component: BlockTree },
    ],
  },
];
