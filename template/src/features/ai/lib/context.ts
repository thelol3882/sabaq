import { course } from "@/course.config";
import type { Block, Question, StudyModule, LessonSection } from "@/content/schema";
import { aiConfig } from "./config";

/** Turn any block/question object into readable text: keeps strings, drops functions (figure components). */
export function toText(value: unknown, depth = 0): string {
  const pad = "  ".repeat(depth);
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "function") return "[figure]";
  if (Array.isArray(value)) return value.map((v) => `${pad}- ${toText(v, depth + 1).trimStart()}`).join("\n");
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([k, v]) => k !== "Component" && typeof v !== "function")
      .map(([k, v]) => {
        const t = toText(v, depth + 1);
        return t.includes("\n") ? `${pad}${k}:\n${t}` : `${pad}${k}: ${t}`;
      })
      .join("\n");
  }
  return "";
}

/** Short human title for a block, used to name tutor threads. */
export function blockTitle(block: Block): string {
  const b = block as unknown as Record<string, unknown>;
  const raw =
    (typeof b.title === "string" && b.title) ||
    (typeof b.text === "string" && b.text) ||
    toText(block).split("\n").find((l) => l.trim() && !l.startsWith("kind:")) ||
    block.kind;
  const clean = String(raw).replace(/\*\*/g, "").replace(/^\s*-\s*/, "").replace(/^\w+:\s*/, "");
  return clean.length > 90 ? clean.slice(0, 87) + "…" : clean;
}

export function systemPrompt(): string {
  const a = aiConfig;
  return [
    `You are a patient, sharp tutor inside a study app for the course ${course.code}: ${course.title}.`,
    a.learnerProfile && `The student: ${a.learnerProfile}`,
    a.examNotes && `Exam: ${a.examNotes}`,
    "Ground every answer in the lesson material you are given. If you add a fact that is not in the material, say it goes beyond the lecture. Never contradict the material silently; if you think it is wrong, say so.",
    "Be concise: usually 80–180 words. Short paragraphs or a few bullets. Use **bold** for the key term and `code` for code. No headings, no preamble, no 'Great question'.",
    a.analogyDomain && `When asked for an analogy, prefer ${a.analogyDomain}, and map each part of the analogy to the real concept explicitly.`,
    "When asked to quiz the student, ask ONE question, wait for the answer, then grade it in one or two sentences and explain.",
    `Reply in ${a.language ?? "English"}.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function blockContext(m: StudyModule, s: LessonSection, block: Block): string {
  return [
    `Module: ${m.title} (exam topic: "${m.examTopic}")`,
    `Section: ${s.title}`,
    "",
    "The part the student is asking about:",
    toText(block),
    "",
    "The rest of the section, for context:",
    toText(s.blocks.filter((b) => b !== block)),
  ].join("\n");
}

export function sectionContext(m: StudyModule, s: LessonSection): string {
  return [`Module: ${m.title} (exam topic: "${m.examTopic}")`, `Section: ${s.title}`, "", "Section content:", toText(s.blocks)].join("\n");
}

export function questionContext(moduleTitle: string, q: Question, response: unknown, correct: boolean): string {
  return [
    `Module: ${moduleTitle}`,
    "Quiz question (indices are 0-based):",
    toText(q),
    "",
    `The student's response (raw): ${JSON.stringify(response)}`,
    `Graded: ${correct ? "correct" : "wrong"}`,
  ].join("\n");
}

export interface QuickPrompt {
  label: string;
  prompt: string;
}

export const blockPrompts = (): QuickPrompt[] => [
  { label: "Explain it differently", prompt: "I don't get this part. Explain it in a different way than the lesson does." },
  {
    label: `Analogy${aiConfig.analogyDomain ? ` (${aiConfig.analogyDomain.split(/[ ,/]/)[0]})` : ""}`,
    prompt: `Explain this with an analogy${aiConfig.analogyDomain ? ` from ${aiConfig.analogyDomain}` : ""}, and map each part of the analogy to the real concept.`,
  },
  { label: "Simpler, step by step", prompt: "Explain this more simply, step by step, as if I'm seeing it for the first time." },
  { label: "Concrete example", prompt: "Give me one concrete example that makes this click." },
  { label: "Quiz me", prompt: "Quiz me on this with one exam-style question. Wait for my answer." },
];

export const imagePrompts = (): QuickPrompt[] => [
  { label: "What am I looking at?", prompt: "Walk me through this picture: what it shows and which parts matter for the exam." },
  { label: "Point out the key features", prompt: "Point out the features in this picture that the lesson talks about, and say where in the picture each one is." },
  { label: "Compare them", prompt: "Compare what is shown in this picture side by side: what is different, and why does it matter?" },
  { label: "Quiz me on the picture", prompt: "Quiz me with one exam-style question about what this picture shows. Wait for my answer." },
];

export const questionPrompts = (correct: boolean): QuickPrompt[] => [
  correct
    ? { label: "Why is this right?", prompt: "I got it right, but explain why the answer is right and why each other option is wrong." }
    : { label: "Why was I wrong?", prompt: "Why was my answer wrong? Point at the exact gap in my thinking." },
  { label: "Explain the idea", prompt: "Explain the idea behind this question differently than the explanation shown." },
  { label: "Similar question", prompt: "Give me one similar question on the same idea (not the same one). Wait for my answer." },
];
