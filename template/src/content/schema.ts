/**
 * Content contract between module authors (src/content/modules/NN-slug/) and the app.
 *
 * Block kinds live in src/blocks/<kind>/ and question types in src/questions/<type>/.
 * This file only defines how they are assembled into sections and modules.
 *
 * Rules for content:
 * - Plain typed data. The only React allowed is a `visual` block's figure component.
 * - Text supports **bold** only (RichText). No markdown lists, no HTML.
 * - Every fact-bearing item carries a `ref` like "L20 S4" or "Textbook p. 344".
 */
import type { Block } from "@/blocks";
import type { Question } from "@/questions";

export type { Block, SourceRef } from "@/blocks";
export type { Question, QuestionType } from "@/questions";

export interface LessonSection {
  /** kebab-case, unique within the module */
  id: string;
  title: string;
  blocks: Block[];
}

export interface StudyModule {
  /** kebab-case; equals the folder name without the NN- prefix */
  id: string;
  /** 1-based position on the dashboard */
  order: number;
  title: string;
  /** One line under the title. */
  subtitle: string;
  /** The exam topic this module covers, ideally in the instructor's exact words. */
  examTopic: string;
  /** Knowledge-base files this module was built from. */
  sources: string[];
  estMinutes: number;
  /** "stub" shows a placeholder; set "ready" when complete. */
  status: "stub" | "ready";
  sections: LessonSection[];
  quiz: Question[];
}

/** A question with the module it belongs to (review / mixed practice). */
export interface QuestionRef {
  moduleId: string;
  question: Question;
}

/** Global question key used by the progress store. */
export const questionKey = (moduleId: string, questionId: string) => `${moduleId}/${questionId}`;
