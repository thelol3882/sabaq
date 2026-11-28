/**
 * Module registry helpers. The module list itself is GENERATED from the folders in
 * src/content/modules/ by `npm run gen` (runs automatically before dev/build/check).
 * Never edit modules.generated.ts by hand.
 */
import type { StudyModule, QuestionRef } from "./schema";
import { generatedModules } from "./modules.generated";

export const modules: StudyModule[] = [...generatedModules].sort((a, b) => a.order - b.order);

export function getModule(id: string): StudyModule | undefined {
  return modules.find((m) => m.id === id);
}

export const readyModules = () => modules.filter((m) => m.status === "ready");

/** Every quiz question in every ready module, tagged with its module id. */
export function allQuestions(): QuestionRef[] {
  return readyModules().flatMap((m) => m.quiz.map((question) => ({ moduleId: m.id, question })));
}
