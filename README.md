<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
  <img src="docs/banner-light.svg" width="100%" alt="sabaq (сабақ, sah-BAHK): Kazakh for lesson">
</picture>

<h1 align="center">sabaq</h1>
<p align="center"><b>сабақ</b> — "lesson" in Kazakh<br/>
A Claude skill that turns course materials into a desktop study app: lessons with figures, retrieval-practice quizzes, a review queue and mixed exam practice.</p>

<p align="center">
  <img src="docs/lesson.png" width="49%" alt="Lesson page"/>
  <img src="docs/feedback.png" width="49%" alt="Quiz feedback"/>
</p>

## What you get

```
lecture PDFs + readings + exam topics
        │  parallel KB agents (one per source)
        ▼
kb/*.md + INDEX.md (topics, priorities, source conflicts)
        │  module plan  →  parallel content agents (one per module folder)
        ▼
Next.js static app  ──  read  →  quiz  →  feedback  →  review until 2-in-a-row
```

| | |
|---|---|
| **Lessons** | 15 block kinds: big idea, logic chain, compare, table, traps, analogy, memory hooks, figures, images with pins and a full-screen viewer, code, formulas, worked examples, video… |
| **Quizzes** | 9 types: MC, select-all, true/false, matching, fill-in, one-sentence short answer (self-graded), put-in-order, calculate, spot-the-line in code |
| **Practice** | exam-format mix or multiple-choice-only drills (matching rows and ordering become extra multiple-choice questions), by module and length |
| **Learning loop** | instant feedback with the trap explained · second chance at the end · Review until right twice in a row · mixed practice across modules |
| **Figures** | diagram kit: Timeline, BarChart, Flow, Tree / attack tree, SequenceDiagram, Layers, RiskMatrix, Diagram, plus one-off SVG per module |
| **Video** | own player for YouTube or local files: play only the useful clip, chapters with notes, speed, ±10 s |
| **AI tutor** | ✦ on any block: explain it differently, an analogy from your world, simpler, an example, quiz me; "why was I wrong?" after answers. Threads are saved per course and listed in Tutor history. **✦ New AI quiz** writes fresh, validated questions from the lesson, focused on your weak spots. Streams from Claude with your own key |
| **Progress** | localStorage, export/import, no server and no account |
| **Keyboard** | 1–9 pick · Enter submit/continue |

<p align="center"><img src="docs/tutor.png" width="70%" alt="AI tutor explaining a figure with an analogy"/></p>
<p align="center"><img src="docs/figures.png" width="90%" alt="Figures from the sample courses"/></p>

## Architecture: built to be extended

```
template/src/
  blocks/<kind>/        lesson block plug-ins     ─┐
  questions/<type>/     question-type plug-ins     ├─ add a folder + register = done
  visual-kit/           reusable SVG figures       │
  media/                video player + engines    ─┘
  content/modules/NN-slug/   one folder per module (generated registry → parallel-safe)
  course.config.ts      name, storage key, quiz rules
  features/             lesson · quiz · review · progress · dashboard (generic)
```

Every block kind and question type is a self-contained plug-in registered with `satisfies`: forgetting a piece is a compile error, and the renderer, quiz runner and validator never change. See [template/ARCHITECTURE.md](template/ARCHITECTURE.md).

## Use it

As a skill: point Claude at this repo; [SKILL.md](SKILL.md) is the workflow (intake → KB → plan → scaffold → content → verify → deliver).

By hand:

```bash
scripts/init-course.sh ../my-course                    # fresh course with a demo module
scripts/init-course.sh ../web --example web-basics     # the sample CS course
cd ../my-course && npm install && npm run app            # prod build on :3000

npm run new-module -- 1 cell-biology "Cell biology"     # scaffold a module
npm run check                                           # typecheck + content rules
npm run build                                           # static site in out/
```

## Repo

| | |
|---|---|
| `SKILL.md` | the workflow Claude follows |
| `template/` | the app (Next.js 16, React 19, Tailwind 4, TS 5) |
| `references/` | KB spec, agent brief templates, learning-design principles |
| `examples/web-basics/` | sample CS course "How the web works": code, formulas, worked examples, video, the CS figures and order / calc / spot questions |
| `scripts/init-course.sh` | create a course from the template |
