import type { StudyModule } from "@/content/schema";
import { sections } from "./lesson";
import { quiz } from "./quiz";

const studyModule: StudyModule = {
  id: "how-the-web-works",
  order: 1,
  title: "From URL to page",
  subtitle: "DNS, TCP/IP layers, latency, architecture, failures and retries",
  examTopic: "What happens when you type a URL and press Enter",
  sources: ["Example content: general knowledge"],
  estMinutes: 30,
  status: "ready",
  sections,
  quiz,
};

export default studyModule;
