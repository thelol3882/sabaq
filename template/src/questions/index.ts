/**
 * Question-type registry. To add a type:
 *   1. create src/questions/<type>/index.tsx exporting `<Type>Question` (type) and `<type>` (QuestionPlugin)
 *   2. add it to the `Question` union and to `questionPlugins` below.
 * The quiz runner, review and validator pick it up automatically.
 */
import type { QuestionPlugin } from "./types";
import { mc, type McQuestion } from "./mc";
import { select, type SelectAllQuestion } from "./select";
import { tf, type TrueFalseQuestion } from "./tf";
import { match, type MatchingQuestion } from "./match";
import { fill, type FillInQuestion } from "./fill";
import { short, type ShortAnswerQuestion } from "./short";
import { order, type OrderQuestion } from "./order";
import { calc, type CalcQuestion } from "./calc";
import { spot, type SpotQuestion } from "./spot";
import { tfFix, type TfFixQuestion } from "./tfFix";

export type Question =
  | McQuestion
  | SelectAllQuestion
  | TrueFalseQuestion
  | MatchingQuestion
  | FillInQuestion
  | ShortAnswerQuestion
  | OrderQuestion
  | CalcQuestion
  | SpotQuestion
  | TfFixQuestion;

export type QuestionType = Question["type"];

export const questionPlugins = {
  mc,
  select,
  tf,
  match,
  fill,
  short,
  order,
  calc,
  spot,
  tfFix,
} satisfies { [T in QuestionType]: QuestionPlugin<Extract<Question, { type: T }>, any> };

/** Loosely typed accessor for generic code (runner, validator). Responses are opaque there. */
export function getQuestionPlugin(type: QuestionType): QuestionPlugin<Question, unknown> {
  return questionPlugins[type] as unknown as QuestionPlugin<Question, unknown>;
}

export type { QuestionBase, QuestionPlugin, InputProps } from "./types";
export type {
  McQuestion,
  SelectAllQuestion,
  TrueFalseQuestion,
  MatchingQuestion,
  FillInQuestion,
  ShortAnswerQuestion,
  OrderQuestion,
  CalcQuestion,
  SpotQuestion,
  TfFixQuestion,
};
