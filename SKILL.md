---
name: "sabaq"
description: "Turn course materials (lecture PDFs, readings, exam topics) into a desktop study app with lessons, figures, videos, an AI tutor, retrieval-practice quizzes and review, built from the sabaq repo template."
---

# sabaq: course materials → study app

Use when someone wants to *learn* a course for an exam, not just read it. Typical asks: "make me an LMS for this course", "turn these lectures into lessons and quizzes", "I need to prepare for the final".

The engine is not rewritten per course. Copy `template/` and write only:
- the knowledge base
- `course.config.ts`
- one folder per module

Everything else is shared building blocks:

| Folder | What |
|---|---|
| `template/` | the app: Next.js static export, plug-in registries, progress store, quiz runner, review, practice |
| `template/src/blocks/` | lesson block kinds: bigIdea, prose, chain, analogy, hooks, table, compare, traps, keyPoints, visual, code, formula, worked, video, image |
| `template/src/questions/` | question types: mc, select, tf, tfFix (true/false with correction), match, fill, short, order, calc, spot; matching and ordering also turn into multiple choice for drills (`toMc`) |
| `template/src/visual-kit/` | data-driven SVG figures: Timeline, BarChart, Flow, Tree (+ attack-tree gates), SequenceDiagram, Layers, RiskMatrix, Diagram, Cladogram |
| `template/src/media/` | the study video player (clip, chapters, speed) for YouTube or local files |
| `template/src/features/ai/` | ✦ AI tutor on every block, section and quiz answer, saved tutor history, and AI-generated quizzes per module, using the learner's own Claude API key |
| `template/src/content/modules/00-how-to-study/` | demo module with the core blocks and question types; the reference for authors (the examples show the rest) |
| `template/CONTENT_GUIDE.md`, `ARCHITECTURE.md` | what content agents read; how to extend |
| `references/` | KB spec, agent brief templates, learning-design principles |
| `scripts/init-course.sh` | create a course app from the template (optionally from an example) |
| `examples/web-basics/` | a sample CS course ("How the web works"): code, formulas, worked examples, a video, the CS figures and the order / calc / spot questions |

If `template/` is missing next to this file (only the instructions were saved), get it from the repo first:
`git clone --depth 1 https://github.com/thelol3882/sabaq` (in a cloud session, attach `thelol3882/sabaq` first), then work from that clone. If it can't be fetched, say so and ask for the repo zip. Do not rebuild the app from these notes.

## Workflow

### 0. Intake: ask once, briefly
Collect these, and ask only for what is missing:
- **Materials**: lecture decks, readings, notes. Note which part is examined.
- **Exam**: formats (MC, select-all, matching, T/F, fill-in, short answer and its length), what is *not* tested, and the instructor's topic list **verbatim** if one exists.
- **Student**: what they already know, how they learn (mechanisms vs facts, languages for memory hooks), past quiz mistakes (weak spots), and the exam date.
- **Course config**: code, title, a storage key unique to the course, and the `ai` tutor section (learner profile, analogy domain, exam notes, language).

Adapt `course.config.ts → rules` to the exam, and set `examTypes` to the exam's exact formats so Mixed practice and AI quizzes match it. For example, if the exam has no short answers, set `minPerType: {}`. When the instructor announces or changes the format late, update `examTypes` and convert questions (e.g. `tf` → `tfFix` keeping their ids, so progress survives).

### 1. Knowledge base: parallel agents, one per source
- Follow `references/kb-spec.md`, one agent per PDF, using the brief from `references/agent-briefs.md`.
- Then write `kb/INDEX.md` yourself: exam topics mapped to files, priorities, timeline, recurring concepts, and **source conflicts**.
- Add `kb/WEAK_SPOTS.md` if there is evidence for it.
- If the session has a Project, save the KB there too. It is reusable for quizzes and office-hours sessions later.

### 2. Plan the modules
- Group the material into 6 to 12 modules by **exam topic**, not by lecture number.
- Each module gets:
  - a title
  - the verbatim exam topic
  - its KB sources
  - 3 to 5 outcomes ("can explain why…")
  - suggested figures
  - the conflicts and weak spots it must surface
- Show the plan to the user in a short table before building, because the plan is expensive to redo.

### 3. Scaffold (orchestrator only)
```
scripts/init-course.sh <dest>            # fresh course with the 00 demo
cd <dest> && npm install
# edit src/course.config.ts
npm run new-module -- 1 slug "Title" "Subtitle" "Exam topic"    # one per module, ALL before step 4
npm run check
```
Keep the 00 demo while authors work, because it is their reference. Remove it before delivery unless the user wants it.

If the course needs a new block kind, question type or figure, add it **now**, before the content wave. Follow ARCHITECTURE.md → Extending, and show it in the 00 demo or an example course.

### 4. Content: parallel agents, one per module folder
- Use the content-agent brief in `references/agent-briefs.md`. Give it real outcomes and real KB section pointers, not "cover lecture 20".
- Agents run `npm run validate -- <id>` themselves.
- Write one module yourself first, or polish one agent module, so the others have a high-quality reference in the actual course voice.
- Pick the blocks the subject needs. Technical courses lean on `code`, `formula`, `worked`, sequence diagrams, and `calc` / `order` / `spot` questions; check every computed answer in code.

### Videos (optional, per module)
Add a `video` block only where moving pictures teach better than text: animations, live demos, worked examples.
- Find candidates with web search, preferring well-known educational channels. Take the ID from a search result, never from memory.
- Get **real** chapter times from the video's chapters or a transcript page. If you can't, use only `start`/`end` + `watchFor`. Never invent timestamps.
- Clip to the useful part (≤8 min) and always add `credit`.
- Tell the user which videos you added so they can check them; the sandbox can't play YouTube, so you can't watch them yourself.

### Images from the lectures (when the course has slides)
Photos, screenshots, maps and slide diagrams are often the point of a lecture. Add `image` blocks from the user's own slides:
- Render contact sheets of each lecture (`pdftoppm -r 22`, then a numbered grid with PIL) and pick the slides that show real things or a key diagram.
- Export picks at 150 dpi to `public/slides/l<lecture>-s<slide>.jpg`, crop text-heavy slides, write `lookFor` only from what you see.
- Add `pins` where a reader should find a feature (placed from a gridded render, verified in a screenshot).
- These files are the user's course material: keep them in the course app, never in the public skill repo.

### 5. Verify: do not skip
1. `npm run check`: 0 errors across all modules.
2. `npm run build`, then `npx serve out -l 4010`, then `npm run shots -- --base http://localhost:4010`. **Look at every figure**: overlapping labels, clipped text, wrong numbers, bars that are illustrative where real data exists.
3. Take one module quiz end to end in a browser (Playwright). Confirm the score, that Review fills up, and that there are no console errors.
4. Spot-check facts against the KB. For high stakes, use a fresh review agent (brief in agent-briefs.md).

### 6. Deliver
- Zip the app without `node_modules`, `.next` or `out`, and send it. If they want it offline, also send a zip of `out/`.
- Tell the user `npm install && npm run app` (production build served on :3000), and that the ✦ AI tutor needs their own Claude API key, pasted on the Overview page.
- Progress is stored per browser; Export and Import move it between browsers.
- Offer to keep running quiz rounds in chat from the same KB.

## Extending the skill itself
New building blocks go into `template/`, never into a single course, so every future course gets them:
- add the plug-in or figure
- use it in `00-how-to-study` or an example course (e.g. `examples/web-basics`)
- document it in CONTENT_GUIDE.md
- run `npm run check && npm run build`
- check that every example still builds and its figures look right (`scripts/init-course.sh /tmp/t --example <name>`, then `npm run shots`)
- never commit a real course's content (lecture-derived modules, KB files, personal progress) to the repo: examples stay generic
- commit in the repo owner's style: lowercase `scope: what it does`, no body, no trailer lines

## Pitfalls already solved (don't reintroduce)
- Client components get a `moduleId`, never the module object, because modules contain functions (figure components).
- The quiz shuffles, so it renders only after hydration (`useHydrated`). The store's server snapshot is empty.
- `incremental: false` in tsconfig, so parallel typechecks don't clash.
- Pin TypeScript 5.x. Don't symlink `node_modules` between apps, because Turbopack refuses it.
- The one-sentence check ignores abbreviations ("e.g.", "Fig. 2", "J. Smith").
- Static export needs at least one module, so a template with zero modules won't build; that is why the demo exists.
