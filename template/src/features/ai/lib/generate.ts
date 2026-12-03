"use client";

import { course } from "@/course.config";
import type { Question, StudyModule } from "@/content/schema";
import { getQuestionPlugin, questionPlugins, type QuestionType } from "@/questions";
import { streamClaude } from "./claude";
import { aiConfig } from "./config";
import { toText } from "./context";
import { examTypes } from "@/shared/lib/exam-types";

/** JSON shape per question type, shown to the model. Only the types the module already uses are offered. */
const SHAPES: Record<QuestionType, string> = {
  mc: '{"type":"mc","prompt":"…","options":["…","…","…","…"],"answer":<index of the correct option>}',
  select: '{"type":"select","prompt":"Select all that …","options":["…","…","…","…","…"],"answers":[<indices of ALL correct options>]}',
  tf: '{"type":"tf","prompt":"<a statement>","answer":true|false}',
  match: '{"type":"match","prompt":"Match …","left":["…","…","…","…"],"right":["…","…","…","…"],"pairs":[<for each left item, the index of its match in right>]}  (shuffle right so pairs is not 0,1,2,3)',
  fill: '{"type":"fill","prompt":"… ___ …","accept":["answer","synonym", "other spelling"]}',
  short: '{"type":"short","prompt":"In one sentence, …","modelAnswer":"<ONE sentence>","mustContain":["<2–4 key ideas the answer must include>"]}',
  order: '{"type":"order","prompt":"Put … in order.","items":["<3–8 steps in the CORRECT order>"]}',
  calc: '{"type":"calc","prompt":"…","answer":<number>,"tolerance":<optional number>,"unit":"<optional>","solution":["<step>","<step>"]}  (compute carefully; small numbers)',
  tfFix: '{"type":"tfFix","prompt":"<a statement; when false, make ONE key term wrong>","answer":true|false,"correction":"<the corrected statement, only when false>","fixKeys":["<the corrected term>","<accepted synonym>"]}  (about half false; fixKeys must NOT appear in the false statement)',
  spot: '{"type":"spot","prompt":"Click the line that …","lang":"python","code":"<≤15 lines, \\n separated>","lines":[<1-based faulty line numbers>]}',
};

export interface GenerateOptions {
  apiKey: string;
  model: string;
  module: StudyModule;
  count: number;
  /** questions the learner keeps missing in this module (prompts + explanations) */
  weak: Question[];
  /** what the learner asked the tutor about in this module */
  askedAbout: string[];
  /** prompts of questions to avoid repeating (course + earlier AI sets) */
  avoid: string[];
  signal?: AbortSignal;
  onProgress?: (written: number) => void;
  /** force these question types (e.g. ["mc"] for a multiple-choice-only quiz) */
  onlyTypes?: QuestionType[];
}

function buildPrompt(o: GenerateOptions, types: QuestionType[]): { system: string; user: string } {
  const system = [
    `You write exam practice questions for the course ${course.code}: ${course.title}.`,
    aiConfig.examNotes && `Exam: ${aiConfig.examNotes}`,
    aiConfig.learnerProfile && `Student: ${aiConfig.learnerProfile}`,
    "Rules:",
    "- Use ONLY facts stated in the lesson material provided. Never invent facts, numbers or names.",
    "- Each question tests one idea. Test understanding (why, what does X show, X vs Y), not trivia.",
    "- Distractors must be plausible look-alikes from the same material.",
    "- explanation: 1–2 sentences on why the answer is right. trap: which wrong option is tempting and why (optional).",
    "- ref: copy the source reference from the material (e.g. a slide or page) the question is based on.",
    "- Do not repeat or lightly reword the existing questions listed.",
    "- Output ONLY a JSON array of question objects. No prose, no markdown fences.",
  ]
    .filter(Boolean)
    .join("\n");

  const user = [
    `Write ${o.count} NEW questions for the module "${o.module.title}" (exam topic: "${o.module.examTopic}").`,
    types.length === 1
      ? `Every question must be of type ${types[0]}.`
      : `Use a mix of these types (at least ${Math.min(types.length, Math.max(3, Math.ceil(o.count / 3)))} different ones): ${types.join(", ")}.`,
    "",
    "JSON shape per type (every question also needs \"explanation\", \"ref\" and optionally \"trap\"):",
    ...types.map((t) => `- ${SHAPES[t]}`),
    "",
    o.weak.length || o.askedAbout.length
      ? [
          "Focus at least half of the questions on what the student struggles with, from a different angle than before:",
          ...o.weak.map((q) => `- missed: ${q.prompt} (key idea: ${q.explanation})`),
          ...o.askedAbout.map((t) => `- asked the tutor about: ${t}`),
        ].join("\n")
      : "",
    "",
    "Existing questions (do not repeat):",
    ...o.avoid.slice(0, 80).map((p) => `- ${p}`),
    "",
    "LESSON MATERIAL:",
    toText(o.module.sections),
  ].join("\n");
  return { system, user };
}

/** Parse + validate the model's output with the same plug-in validators as hand-written content. */
export function validateGenerated(raw: string, setId: string, allowed: QuestionType[]): { questions: Question[]; dropped: number } {
  const start = raw.indexOf("[");
  const end = raw.lastIndexOf("]");
  if (start < 0 || end <= start) return { questions: [], dropped: 0 };
  let arr: unknown;
  try {
    arr = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return { questions: [], dropped: 0 };
  }
  if (!Array.isArray(arr)) return { questions: [], dropped: 0 };
  const out: Question[] = [];
  let dropped = 0;
  arr.forEach((item, i) => {
    try {
      const q = item as Question & Record<string, unknown>;
      if (!q || typeof q !== "object" || !(q.type in questionPlugins) || !allowed.includes(q.type)) throw new Error("type");
      if (typeof q.prompt !== "string" || !q.prompt.trim() || typeof q.explanation !== "string") throw new Error("fields");
      if (q.type === "tf" && typeof q.answer !== "boolean") throw new Error("tf");
      if (q.type === "mc" && !Array.isArray(q.options)) throw new Error("mc");
      if (q.type === "select" && (!Array.isArray(q.options) || !Array.isArray(q.answers))) throw new Error("select");
      if (q.type === "match" && (!Array.isArray(q.left) || !Array.isArray(q.right) || !Array.isArray(q.pairs) || q.right.length !== q.left.length)) throw new Error("match");
      if (q.type === "fill" && !Array.isArray(q.accept)) throw new Error("fill");
      if (q.type === "short" && (!Array.isArray(q.mustContain) || typeof q.modelAnswer !== "string")) throw new Error("short");
      if (q.type === "order" && !Array.isArray(q.items)) throw new Error("order");
      if (q.type === "calc" && (typeof q.answer !== "number" || !Array.isArray(q.solution))) throw new Error("calc");
      if (q.type === "spot" && (typeof q.code !== "string" || !Array.isArray(q.lines))) throw new Error("spot");
      if (q.type === "tfFix" && (typeof q.answer !== "boolean" || (!q.answer && (!Array.isArray(q.fixKeys) || typeof q.correction !== "string")))) throw new Error("tfFix");
      const errors = getQuestionPlugin(q.type).validate?.(q)?.errors ?? [];
      if (errors.length) throw new Error(errors.join("; "));
      out.push({ ...q, id: `ai-${setId}-${i}`, ref: typeof q.ref === "string" && q.ref ? q.ref : "AI · from the lesson", tags: ["ai"] } as Question);
    } catch {
      dropped++;
    }
  });
  return { questions: out, dropped };
}

/** Generate one set. Resolves with the validated questions (invalid ones dropped). */
export async function generateQuestions(o: GenerateOptions, setId: string): Promise<{ questions: Question[]; dropped: number }> {
  // exam formats if the course declares them, otherwise the types this module already uses
  const used = [...new Set(o.module.quiz.map((q) => q.type))] as QuestionType[];
  const types = o.onlyTypes?.length
    ? o.onlyTypes
    : examTypes.length
      ? examTypes
      : used.length
        ? used
        : (["mc", "select", "tf", "match", "fill", "short"] as QuestionType[]);
  const { system, user } = buildPrompt(o, types);
  let raw = "";
  await streamClaude({
    apiKey: o.apiKey,
    model: o.model,
    system,
    messages: [{ role: "user", content: user }],
    maxTokens: Math.min(16000, 900 + o.count * 450),
    signal: o.signal,
    onText: (chunk) => {
      raw += chunk;
      o.onProgress?.((raw.match(/"type"\s*:/g) ?? []).length);
    },
  });
  return validateGenerated(raw, setId, types);
}
