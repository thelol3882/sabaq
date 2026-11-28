/**
 * Scaffold a module folder (a stub) and regenerate the registry.
 *
 *   npm run new-module -- <order> <slug> "<Title>" ["<subtitle>"] ["<exam topic>"]
 *   npm run new-module -- 3 cell-biology "Cell biology" "Membranes and transport" "Cells: structure and transport"
 *
 * Creates src/content/modules/NN-slug/{index.ts, lesson.ts, quiz.ts, visuals/}.
 * Safe for parallel work: create ALL stubs first (orchestrator), then hand one folder to each author.
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";

const [orderArg, slug, title, subtitle = "", examTopic = ""] = process.argv.slice(2);
const order = Number(orderArg);
if (!Number.isInteger(order) || order < 0 || !slug || !title || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new-module -- <order> <kebab-slug> "<Title>" ["<subtitle>"] ["<exam topic>"]');
  process.exit(1);
}
const folder = join(process.cwd(), "src/content/modules", `${String(order).padStart(2, "0")}-${slug}`);
if (existsSync(folder)) {
  console.error(`Already exists: ${folder}`);
  process.exit(1);
}
mkdirSync(join(folder, "visuals"), { recursive: true });
const q = (s: string) => JSON.stringify(s);
writeFileSync(
  join(folder, "index.ts"),
  `import type { StudyModule } from "@/content/schema";
import { sections } from "./lesson";
import { quiz } from "./quiz";

const studyModule: StudyModule = {
  id: ${q(slug)},
  order: ${order},
  title: ${q(title)},
  subtitle: ${q(subtitle)},
  examTopic: ${q(examTopic || title)},
  sources: [],
  estMinutes: 25,
  status: "stub", // → "ready" when complete (see references/content-guide.md)
  sections,
  quiz,
};

export default studyModule;
`,
);
writeFileSync(join(folder, "lesson.ts"), `import type { LessonSection } from "@/content/schema";\n\nexport const sections: LessonSection[] = [];\n`);
writeFileSync(join(folder, "quiz.ts"), `import type { Question } from "@/content/schema";\n\nexport const quiz: Question[] = [];\n`);
writeFileSync(join(folder, "visuals", ".gitkeep"), "");
console.log(`Created ${folder}`);
execSync("npx tsx scripts/gen-registry.ts", { stdio: "inherit" });
