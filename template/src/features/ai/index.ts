/** AI tutor: ask about any block, section or quiz answer, using the learner's own Claude API key. */
export { AskPanel } from "./components/AskPanel";
export { AskButton } from "./components/AskButton";
export { AiSettingsForm } from "./components/AiSettingsForm";
export { blockContext, sectionContext, questionContext, blockPrompts, imagePrompts, questionPrompts, blockTitle } from "./lib/context";
export { useTutorHistory, tutorHistory, blockThreadId, sectionThreadId, questionThreadId, type TutorThread } from "./lib/history";
export { TutorHistory } from "./components/TutorHistory";
export { Markdown } from "./components/Markdown";
export { useAiSettings } from "./lib/settings";
export { useAllQuestionRefs, useGeneratedSets, generatedStore } from "./lib/generated";
