import type { ComponentType } from "react";
import type { SourceRef } from "@/blocks/types";

/** Fields every question has, whatever its type. */
export interface QuestionBase {
  /** kebab-case, unique within the module, permanent (progress is keyed by it) */
  id: string;
  prompt: string;
  /** Why the answer is right. 1–3 sentences. Shown after answering. */
  explanation: string;
  /** Which distractor is the trap and why. */
  trap?: string;
  ref: SourceRef;
  /** "weak-spot" puts the question in Review from day one; "conflict" marks disagreeing sources. */
  tags?: ("weak-spot" | "conflict")[];
}

export interface InputProps<Q, R> {
  question: Q;
  response: R;
  onChange: (r: R) => void;
  /** after submit: show right/wrong styling and lock inputs */
  revealed: boolean;
}

/**
 * A question-type plug-in. One folder per type under src/questions/<type>/.
 * To add a type: create the folder (type + plugin), then register it in src/questions/index.ts.
 */
export interface QuestionPlugin<Q extends { type: string }, R> {
  type: Q["type"];
  /** Shown as a badge above the prompt. */
  label: string;
  emptyResponse(q: Q): R;
  /** Can the user press "Check"? */
  isAnswerable(r: R): boolean;
  grade(q: Q, r: R): boolean;
  Input: ComponentType<InputProps<Q, R>>;
  /**
   * Optional step between submitting and grading (e.g. short answer: compare to the model
   * and tick a checklist). Rendered under the input; grade() is called after it.
   */
  SelfCheck?: ComponentType<InputProps<Q, R>>;
  /** Optional extra content inside the feedback panel. */
  FeedbackExtra?: ComponentType<{ question: Q }>;
  /** Number key n (1-based) pressed while answering → new response, or null to ignore. */
  onNumberKey?(q: Q, r: R, n: number): R | null;
  /** Hint shown under the question while answering. */
  keyHint?: string;
  /** Structural checks run by `npm run validate`. */
  validate?(q: Q): { errors?: string[]; warnings?: string[] };
}
