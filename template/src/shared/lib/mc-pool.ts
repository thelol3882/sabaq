import type { QuestionRef } from "@/content/schema";
import { getQuestionPlugin } from "@/questions";

/**
 * Every question that can be asked as plain multiple choice: native mc questions plus those
 * derived from other types via their plug-in's toMc (matching rows, "which comes first?", …).
 * Derived questions carry no tags, so they only reach Review after being answered wrong.
 */
export function mcPool(refs: QuestionRef[]): QuestionRef[] {
  return refs.flatMap((r) => {
    const toMc = getQuestionPlugin(r.question.type).toMc as ((q: unknown) => QuestionRef["question"][]) | undefined;
    if (!toMc) return [];
    return toMc(r.question).map((question) => ({ moduleId: r.moduleId, question: question === r.question ? question : { ...question, tags: undefined } }));
  });
}
