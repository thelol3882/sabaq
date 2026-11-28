import type { StudyModule } from "@/content/schema";
import { sections } from "./lesson";
import { quiz } from "./quiz";

const studyModule: StudyModule = {
  id: "how-to-study",
  order: 0,
  title: "How to study with this app",
  subtitle: "Why quizzing beats rereading, and how this app uses it",
  examTopic: "Getting started",
  sources: ["references/learning-design.md"],
  estMinutes: 10,
  status: "ready",
  sections,
  quiz,
};

export default studyModule;
