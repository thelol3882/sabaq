/**
 * Content validator.
 *   npm run validate                 all modules
 *   npm run validate -- <module-id>  one module (use this when authors work in parallel)
 *
 * Generic checks live here; type-specific checks come from each plug-in's validate().
 * Rules (minimum questions, required types…) come from src/course.config.ts.
 * Exits 1 on any error.
 */
import { modules } from "../src/content/registry";
import { getBlockPlugin, type Block } from "../src/blocks";
import { getQuestionPlugin, questionPlugins } from "../src/questions";
import type { StudyModule } from "../src/content/schema";
import { course } from "../src/course.config";
import { existsSync } from "node:fs";
import { join } from "node:path";

const only = process.argv[2];
const errors: string[] = [];
const warnings: string[] = [];
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const R = course.rules;

function collect(at: string, res?: { errors?: string[]; warnings?: string[] }) {
  res?.errors?.forEach((e) => errors.push(`${at}: ${e}`));
  res?.warnings?.forEach((w) => warnings.push(`${at}: ${w}`));
}

function checkModule(m: StudyModule) {
  if (!kebab.test(m.id)) errors.push(`${m.id}: module id must be kebab-case`);
  if (m.status === "stub") {
    warnings.push(`${m.id}: still a stub`);
    return;
  }

  const sectionIds = new Set<string>();
  for (const s of m.sections) {
    const at = `${m.id}/${s.id}`;
    if (!kebab.test(s.id)) errors.push(`${at}: section id must be kebab-case`);
    if (sectionIds.has(s.id)) errors.push(`${at}: duplicate section id`);
    sectionIds.add(s.id);
    if (!s.blocks.length) errors.push(`${at}: section has no blocks`);
    for (const b of s.blocks) {
      const plugin = getBlockPlugin(b.kind) as unknown as { validate?: (b: Block) => { errors?: string[]; warnings?: string[] } };
      if (!plugin) errors.push(`${at}: unknown block kind "${(b as { kind: string }).kind}"`);
      else collect(`${at} [${b.kind}]`, plugin.validate?.(b));
      if (b.kind === "image")
        for (const img of b.images)
          if (img.src.startsWith("/") && !existsSync(join("public", img.src))) errors.push(`${at} [image]: file public${img.src} not found`);
    }
  }
  if (m.sections.length < R.minSections) errors.push(`${m.id}: ready module needs ≥${R.minSections} sections`);
  if (R.requireVisual && !m.sections.some((s) => s.blocks.some((b) => b.kind === "visual" || b.kind === "image")))
    warnings.push(`${m.id}: no figure — add a visual or image block`);

  const qIds = new Set<string>();
  for (const q of m.quiz) {
    const at = `${m.id}/${q.id}`;
    if (qIds.has(q.id)) errors.push(`${m.id}: duplicate question id "${q.id}"`);
    qIds.add(q.id);
    if (!kebab.test(q.id)) errors.push(`${at}: question id must be kebab-case`);
    if (!q.prompt.trim()) errors.push(`${at}: empty prompt`);
    if (!q.explanation.trim()) errors.push(`${at}: empty explanation`);
    if (!q.ref.trim()) errors.push(`${at}: missing ref`);
    if (!(q.type in questionPlugins)) {
      errors.push(`${at}: unknown question type "${q.type}"`);
      continue;
    }
    const plugin = getQuestionPlugin(q.type);
    collect(at, plugin.validate?.(q));
    // multiple-choice versions derived from this question (matching rows, "which comes first?")
    const derived = plugin.toMc?.(q) ?? [];
    for (const d of derived) {
      if (d === q) continue;
      if (qIds.has(d.id)) errors.push(`${m.id}: derived id "${d.id}" collides with a question id`);
      collect(`${at} → mc ${d.id}`, getQuestionPlugin("mc").validate?.(d));
    }
  }

  const count = m.quiz.length;
  if (count < R.minQuestions) errors.push(`${m.id}: needs ≥${R.minQuestions} questions (has ${count})`);
  if (count > R.maxQuestions) warnings.push(`${m.id}: more than ${R.maxQuestions} questions — consider trimming`);
  const types = new Set(m.quiz.map((q) => q.type));
  if (types.size < R.minQuestionTypes)
    errors.push(`${m.id}: use ≥${R.minQuestionTypes} question types (has ${[...types].join(", ")})`);
  for (const [type, min] of Object.entries(R.minPerType)) {
    const n = m.quiz.filter((q) => q.type === type).length;
    if (min && n < min) errors.push(`${m.id}: needs ≥${min} "${type}" questions (has ${n})`);
  }
}

const ids = modules.map((m) => m.id);
if (new Set(ids).size !== ids.length) errors.push("duplicate module ids");
const orders = modules.map((m) => m.order);
if (new Set(orders).size !== orders.length) errors.push("duplicate module order values");

const targets = only ? modules.filter((m) => m.id === only) : modules;
if (only && !targets.length) errors.push(`no module with id "${only}"`);
targets.forEach(checkModule);

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
const qCount = targets.reduce((n, m) => n + m.quiz.length, 0);
console.log(`\n${targets.length} module(s), ${qCount} questions — ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
