# Content guide: writing a module

Reference implementations: `src/content/modules/00-how-to-study/` (the core blocks and question types) and the example courses in the skill repo (`examples/web-basics` uses code, formulas, worked examples, video and the CS figures). Copy their shape.

## Your folder is the only place you edit

```
src/content/modules/NN-slug/
  index.ts      metadata + status (exists as a stub: keep id / order / title / examTopic)
  lesson.ts     export const sections: LessonSection[]
  quiz.ts       export const quiz: Question[]
  visuals/      figure components, PascalCase.tsx
```

Do not edit anything outside your folder: not `src/blocks`, `src/questions`, `src/visual-kit`, `src/features`, `src/shared`, `course.config.ts` or another module. If you need a new block kind, question type or figure type, say so in your report; the orchestrator adds it (see ARCHITECTURE.md → Extending).

Check your work. Both must pass with 0 errors, and you should aim for 0 warnings:

```
npm run typecheck
npm run validate -- <module-id>
```

## Audience and voice

The reader is a student who must pass a closed-format exam soon. The course brief says which formats and what is not tested; follow it.

- **Mechanism before names.** Hang every fact off a "because".
- **Cut ruthlessly.** Keep only exam-relevant facts. A module should read in about 25 to 35 minutes.
- Write short sentences in plain English. Use `**bold**` for one key term per sentence, sparingly, and `` `code` `` for identifiers, commands and literal input. Those are the only two kinds of markup.
- Every fact-bearing block gets a `ref` (slide or page from the knowledge base, e.g. `"L22 S26"`, `"Textbook p. 276"`).
- Use only facts from the knowledge-base files in your brief. If sources disagree, say so in a `traps` block and name which source says what.

## Lesson: 3–6 sections, one idea each

A good section mixes 2 to 5 blocks, e.g. `bigIdea` → `chain` → `visual` → `table` → `traps`.

| Block | Use for | Limits |
|---|---|---|
| `bigIdea` | The single takeaway | 1–3 sentences |
| `prose` | Short explanation | ≤3 paragraphs, ~60 words each |
| `chain` | Cause → effect logic | 3–8 steps, one line each |
| `compare` | X vs Y in two columns | 3–6 points per side |
| `table` | Must-know facts | Exam-relevant rows only |
| `traps` | Look-alikes, "first/oldest", conflicting sources | trap = the wrong belief; truth = the fix |
| `analogy` | A hard idea through an everyday, programming or gaming analogy | 1–3 per module |
| `hooks` | Memory hooks for names (see below) | Only names the exam needs |
| `keyPoints` | A few bullets | 3–6 |
| `visual` | A figure | ≥1 per module, ideally 2–3 |
| `code` | A listing with marked lines; 2 variants = vulnerable vs fixed | ≤30 lines each |
| `formula` | One formula with a symbol legend (Unicode: ᵉ ᵈ ⁻¹ ⊕ ≡) | 1–3 lines |
| `worked` | An algorithm run on small numbers, step by step | 2–10 steps; pair with `calc` questions on other numbers |
| `video` | A short clip in the app's player, with chapters | ≤8 min clip; see Videos below |
| `image` | Real pictures: slides, specimens, sites, maps; 1–3 side by side, optional pins | see Images below |

### Memory hooks: strict style

The hook lives **inside the name**: part of the name sounds like a word the reader knows (in their languages, or from gaming or IT) and links to the key fact in **one step**.

- No multi-step stories and no "same first letter".
- Never point two hooks at the same fact.
- If no good hook exists, skip the name. A weak hook is worse than none.

Good: `Kerberos` → "**Cerberus**, the three-headed guard dog → three parties: client, server and the key distribution centre".

## Visuals

Prefer the diagram kit (`import { Timeline, BarChart, Flow, Tree } from "@/visual-kit"`):

| Figure | Use for |
|---|---|
| `Timeline` | Any "when" question; lanes on a log or linear scale |
| `BarChart` | Comparing a handful of quantities. Use **real numbers from the sources**, never illustrative ones unless the caption says so |
| `Flow` | A cause → effect chain as boxes and arrows |
| `Tree` | Family trees, classifications, CA hierarchies; attack trees with `gate: "and" \| "or"` |
| `SequenceDiagram` | Protocols and message flows: TLS, Kerberos, Diffie–Hellman, MITM |
| `Layers` | Stacked levels with allowed/denied arrows: Bell–LaPadula, Biba, protection rings, network stacks |
| `RiskMatrix` | Likelihood × impact with plotted risks |
| `Cladogram` | Cladograms with shared-derived traits marked on the branch where they evolved, clade brackets on top, ancestral traits at the root |
| `Diagram` | Any boxes-and-arrows on a grid, with ⊕, key, database and document shapes: cipher modes, sign/verify, PKI, architectures |

For anything else, write a one-off component in `visuals/`. Follow these rules:

- It is a pure SVG component: `<svg viewBox="0 0 680 H" width="100%">`.
- Use colours only through `var(--fig-*)` or the `fill` / `stroke` / `ink` maps in `@/visual-kit`.
- Text is 12–14px.
- No text may overlap lines or shapes, and leave margins.
- Draw schematics, not illustrations: simple shapes that make the *mechanism* visible.

## Videos

Use a video only when it shows something text and a figure can't: an animation of a process, a live demo of an attack, a lecturer working an example.

- Prefer well-known educational channels. Confirm the video ID from a search result; never type an ID from memory.
- Clip it: set `start` / `end` to the useful part (≤8 min).
- **Chapter times must be real.** Take them from the video's own chapters or a transcript page. If you can't get real times, use `start`/`end` and `watchFor` without chapters. Never guess timestamps.
- `credit` is required for third-party videos.
- Own recordings or downloads go in `public/videos/` and use `file: "/videos/name.mp4"`.

## Images

Use an `image` block for what a drawn figure can't give: a photo of the real object, a screenshot, a map, or a lecture slide's own diagram. Drawn figures explain a mechanism; images show the real thing the exam will picture.

- Take them from the course's own material first: render a lecture slide with `pdftoppm -r 150 -png -f N -l N lecture.pdf out`, crop if the slide is mostly text, save as JPEG (quality ~85) in `public/slides/`.
- **Look at every slide you use** and write `lookFor` from what is actually in it: 1–3 short points, the features the lesson names.
- 2–3 images = a comparison (label each). `layout: "side"` puts one image next to its notes.
- `pins` mark points by fraction of width/height (`x: 0.33, y: 0.53`). Place them from a gridded render, then check them in a screenshot. Readers can hide pin labels and test themselves.
- Every picture opens in the full-screen viewer (zoom, pan, arrows, labels on/off), and the ✦ tutor receives the image itself, so `alt` must say what it shows.
- Course slides and book figures stay in the course app. Never commit them to a public repo; examples use your own drawings or public-domain images.

## Quiz: 12–18 questions

The exact rules are in `src/course.config.ts → rules`, and the validator enforces them.

- Mix the types. Core: `mc`, `select`, `tf`, `match`, `fill`, `short`. Include at least 3 `short` (one-sentence) questions about "why / what does X show / X vs Y".
- Extra types where the subject fits:
  - `order`: put 3–8 steps in sequence (`items` in the correct order; the app shuffles).
  - `calc`: numeric answer with optional `tolerance` and `unit`, plus a step-by-step `solution`. **Run the numbers in code** before writing them.
  - `spot`: click the faulty line(s) in ≤25 lines of code (`lines` are 1-based).
  - `tfFix`: true/false **with correction**. When false, exactly ONE key term is wrong; give `correction` (the fixed statement) and `fixKeys` (the corrected term + synonyms, none of which may appear in the false statement). Graded automatically.
- If the exam uses a fixed set of formats, the course lists them in `course.config.ts → examTypes`; Mixed practice and AI quizzes then use only those, so write plenty of them.
- Each question tests one idea the lesson taught. Nothing else.
- `explanation` says why the answer is right in 1–3 sentences. `trap` says which distractor is tempting and why. `ref` gives the source.
- Distractors must be plausible look-alikes from the same topic.
- In `fill`, the prompt shows the blank as `___`, and `accept` lists every reasonable spelling or synonym.
- In `short`, `modelAnswer` is ONE sentence and `mustContain` has 2–4 concrete items the student ticks to self-grade.
- In `match`, use 3–5 rows; `pairs[i]` is the index in `right` that matches `left[i]`.
- Tags: `"weak-spot"` goes only on items your brief lists as weak spots; `"conflict"` marks questions where sources disagree.
- Question ids are kebab-case and **permanent**, because progress is keyed by them.

## Done means

- `status: "ready"`
- typecheck is clean
- `validate -- <id>` reports 0 errors
- at least 1 visual
- quiz within the rules
