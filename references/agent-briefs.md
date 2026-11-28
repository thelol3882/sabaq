# Agent brief templates

Each agent starts cold. A brief must contain everything it needs and nothing it needs to guess. Fill in the `{…}` parts.

## Rules for every parallel wave
- **One agent = one output location** (one KB file, or one module folder). Never two agents on one folder.
- Shared files (`blocks/`, `questions/`, `visual-kit/`, `course.config.ts`, `kb/INDEX.md`) are the orchestrator's alone. Agents propose changes in their report.
- Create every stub **before** launching the wave (`npm run new-module …` for each), so the registry is final and no agent writes to it.
- Validate per module (`npm run validate -- <id>`), not globally, because other modules may be mid-edit.
- If another agent's half-written file breaks `typecheck`, wait and re-run. Never edit their folder.

## KB agent

```
You are writing one knowledge-base file for a {course} final-exam prep app.

Source: {absolute path to the PDF}
Output: {kb dir}/{slug}.md
Work dir for temp files: /tmp/{slug}/

{paste references/kb-spec.md, with the Context section filled in}
```

## Content agent (one module)

```
You are writing ONE module of a study app for the {course} final.

App: {app dir}. Read CONTENT_GUIDE.md and ARCHITECTURE.md first. Then read the reference module
src/content/modules/00-how-to-study/ (or {another finished module}).

Your folder: src/content/modules/{NN-slug}/ (the stub exists). Edit nothing outside it.

Module: "{title}". Exam topic (instructor's words): "{verbatim topic}".
What the student must be able to do after this module:
- {outcome 1: e.g. "explain why X leads to Y in one sentence"}
- {outcome 2}
- …

Sources (only these; cite them in ref):
- {kb/L20_….md}: sections …
- {kb/R_….md}: pages …
Source conflicts to surface (traps block + "conflict"-tagged question): {from INDEX §4, or "none"}
Weak spots to tag "weak-spot": {from WEAK_SPOTS.md, or "none"}

Student: {who they are and how they learn, e.g. "CS student, prefers mechanisms over names,
analogies from programming and games, memory hooks in the languages they speak"}. Exam formats: {…}. Not tested: {…}.

Figures to draw (≥2): {suggestions, e.g. "Timeline of sites", "BarChart of brain sizes using the real
numbers in kb/…"}. Use @/visual-kit first.

Done when: status "ready"; `npm run typecheck` is clean; `npm run validate -- {id}` gives 0 errors and
0 warnings.
Reply with: the files you wrote, the question count by type, anything you could not source, and any
schema or kit change you wanted but did not make.
```

## Review agent (optional, high-stakes)
A fresh agent that has not seen the authoring, given the KB files and one finished module:

```
Check every fact in src/content/modules/{NN-slug}/ against {kb files}. List each claim that is
unsupported, contradicted, or has the wrong ref, and each question with zero or two defensible
answers. Do not edit files. Report as: location | problem | fix.
```
