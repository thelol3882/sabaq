# Architecture

Next.js App Router, static export (`out/`, no server), React 19, Tailwind v4 and TypeScript, for **desktop only**. Progress lives in localStorage.

```
src/
  app/                  thin routes: /, /modules/[id], /modules/[id]/quiz, /review, /practice, /tutor
  course.config.ts      course name, storage key, quiz rules           ← per course
  content/
    schema.ts           LessonSection, StudyModule (composes Block + Question)
    registry.ts         modules list helpers
    modules.generated.ts  GENERATED from the folders below (npm run gen)
    modules/NN-slug/    one folder per module                          ← content authors
  blocks/<kind>/        lesson block plug-ins: type + Render + validate
  questions/<type>/     question-type plug-ins: type + Input + grade + validate
  visual-kit/           reusable SVG figures (Timeline, BarChart, Flow, Tree, SequenceDiagram,
                        Layers, RiskMatrix, Diagram) + tokens
  media/                VideoPlayer + engines (HTML5 file, YouTube IFrame API)
  features/
    lesson/             LessonView, BlockRenderer (delegates to blocks/)
    quiz/               QuizRunner (generic, delegates to questions/)
    review/             Review queue, Mixed practice
    progress/           localStorage store (useSyncExternalStore) + hooks
    ai/                 tutor: Ask panel on blocks, sections and quiz feedback; streams from the
                        Claude API in the browser with the learner's own key (localStorage)
    dashboard/ navigation/
  shared/               ui/ (Button, Card, Badge, ProgressBar, RichText), lib/
```

Dependency direction: `app → features → (content, blocks, questions, visual-kit) → shared`. A feature never imports another feature's internals, and content never imports features.

## Why it is shaped like this

- **Content is typed data.** A module is a TS object checked by the compiler and by `npm run validate`. Authors cannot break the UI, only their own folder.
- **Parallel-safe.** Each module is one folder. The registry is generated, so nobody edits a shared list. Typechecks are non-incremental (no shared `.tsbuildinfo`).
- **Plug-ins, not switches.** Block kinds and question types each live in their own folder and register in one map with `satisfies`. Forgetting a piece is a compile error, and the renderer, runner and validator need no edits.
- **Server/client boundary.** Modules contain React components (figures), so client components receive a `moduleId` string and look the module up themselves.
- **Hydration.** The progress store's server snapshot is empty. The quiz renders only after hydration because it shuffles.

## Learning behaviour (features/quiz, features/progress)

- One question at a time, with immediate feedback: explanation, trap and source.
- Misses come back once at the end of the session as a **second chance**. The score counts first attempts only.
- **Review** = questions answered wrong whose streak is below `course.learnedStreak`, plus anything tagged `weak-spot` and not yet learned.
- **Mixed practice** = `course.practiceSize` shuffled questions from all ready modules.
- Keys: 1–9 pick or toggle (from each plug-in's `onNumberKey`), Enter submits or continues, Shift+Enter adds a newline.
- Short answers are self-graded against a `mustContain` checklist. The plug-in's `SelfCheck` step handles this.

## Extending

### New lesson block kind
1. `src/blocks/<kind>/index.tsx`: export `interface <Kind>Block { kind: "<kind>"; ... }` and `const <kind>: BlockPlugin<<Kind>Block>` with `Render` and optionally `validate`.
2. In `src/blocks/index.ts`, add it to the `Block` union and to `blockPlugins`. TypeScript then flags anything missing.
3. Use it in `00-how-to-study` or an example course so it gets rendered and screenshotted. Add a row to CONTENT_GUIDE.md.

### New question type
1. `src/questions/<type>/index.tsx`: export the question interface (extends `QuestionBase`) and a `QuestionPlugin<Q, R>`. You must provide `emptyResponse`, `isAnswerable`, `grade` and `Input`. These are optional: `SelfCheck`, `FeedbackExtra`, `onNumberKey`, `keyHint`, `validate`.
2. Register it in `src/questions/index.ts` (the union and `questionPlugins`).
3. Add an example question to `00-how-to-study` or an example course and document it in CONTENT_GUIDE.md.
4. To require it per module, add it to `course.config.ts → rules.minPerType`.

### New figure type
1. Create `src/visual-kit/<Name>.tsx`. Make it data-driven, use `./tokens` for colours, and use viewBox width 680.
2. Export it from `src/visual-kit/index.ts`, use it in `00-how-to-study` or an example course, and check it with `npm run shots`.

### Blocks that talk to the tutor
`src/blocks/ask-context.tsx` gives a block access to its own tutor thread: the lesson page provides `renderPanel` per block, and the image viewer uses it to open the tutor beside the picture. `AskPanel` takes `images` (URLs); `withImages` in `features/ai/lib/claude.ts` attaches them to the first message of each request (downscaled to ≤1568 px, cached), while the saved thread stays text-only.

### New video backend
`src/media/engines.ts` defines `VideoEngine` (play, pause, seek, time, duration, setRate, playing, destroy). Implement it for the new source (Vimeo, HLS…), select it in `VideoPlayer`, and add a field to the `video` block. The control bar, chapters and clip logic stay as they are.

### AI tutor
`features/ai/` is self-contained. `lib/context.ts` turns blocks and questions into text (functions such as figure components are dropped), builds the system prompt from `course.config.ts → ai`, and defines the quick prompts. `lib/claude.ts` is a fetch-based streaming client. `lib/history.ts` saves one thread per anchor (block, section or quiz question) in localStorage under `<storageKey>.tutor`, capped at 300 threads; `/tutor` lists them. `lib/generate.ts` writes new questions for a module (`/modules/[id]/ai`): it sends the lesson text, the existing prompts to avoid and the learner's weak spots, asks for JSON in the module's own question types, and keeps only items that pass the same plug-in validators as hand-written content. Sets live in `<storageKey>.aiquiz`; their misses reach Review via `useAllQuestionRefs()`, and "Flag as wrong" removes a question everywhere. To put the tutor somewhere new, render `<AskPanel title context prompts onClose />` and mark any page-level key handlers to ignore events from `[data-ai-panel]`.

### Multiple-choice drills
A question plug-in can implement `toMc(q)` to turn itself into plain multiple-choice questions (matching → one per row, ordering → "which comes first/last?"). `shared/lib/mc-pool.ts` collects native + derived ones for the **Practice** page's "Multiple choice only" format; derived ids are `<id>~<n>`, their misses reach Review, and the validator checks every derived question too.

### New page or feature
Add it under `src/features/<name>/`, with a thin route in `src/app/` and a sidebar link in `features/navigation`.

## Commands

| | |
|---|---|
| `npm run app` | production build + serve on :3000 (what the learner uses) |
| `npm run dev` | dev server while editing content (regenerates the registry first) |
| `npm run new-module -- 3 slug "Title" "Subtitle" "Exam topic"` | create a stub module folder |
| `npm run check` | gen + typecheck + validate (all modules) |
| `npm run validate -- <id>` | validate one module |
| `npm run build` | static export to `out/` |
| `npm run start` | serve an existing `out/` on :3000 |
| `npm run shots -- --base http://localhost:3000` | screenshot every figure to `shots/` |
