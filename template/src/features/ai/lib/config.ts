import { course } from "@/course.config";

/** Per-course tutor settings (optional `ai` section in course.config.ts). */
export interface AiCourseConfig {
  /** who the learner is and how they learn; goes into the system prompt */
  learnerProfile?: string;
  /** where analogies should come from, e.g. "programming and CS", "football", "cooking" */
  analogyDomain?: string;
  /** exam formats and rules worth knowing when explaining */
  examNotes?: string;
  /** reply language, e.g. "English" */
  language?: string;
}

export const aiConfig: AiCourseConfig = (course as { ai?: AiCourseConfig }).ai ?? {};

export const MODELS = [
  { id: "claude-sonnet-5-5", label: "Sonnet 5.5 · balanced" },
  { id: "claude-haiku-5-5", label: "Haiku 5.5 · fastest, cheapest" },
  { id: "claude-opus-5-5", label: "Opus 5.5 · strongest" },
] as const;
export const DEFAULT_MODEL = MODELS[0].id;
