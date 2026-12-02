import { course } from "@/course.config";
import type { QuestionType } from "@/questions";

/**
 * The question types the real exam uses (course.config.ts → examTypes). Mixed practice and
 * AI-generated quizzes stick to these; module quizzes may use more types as learning tools.
 * Empty or missing = every type counts.
 */
export const examTypes: QuestionType[] = ((course as { examTypes?: readonly string[] }).examTypes ?? []) as QuestionType[];

export const isExamType = (t: QuestionType) => examTypes.length === 0 || examTypes.includes(t);
