# Knowledge-base file spec

One KB file per source: a lecture deck, a reading, or a chapter. A KB agent writes exactly one file. Paste this spec into its brief and fill in the `{…}` parts.

## Context to give the agent
- Course, and which part is examined (e.g. "post-midterm only, lectures 14–26").
- Exam formats (e.g. MC, select-all, matching, T/F, fill-in, one-sentence short answer).
- What is NOT tested (e.g. "researcher names are not tested: omit them").
- What to prioritise, usually mechanisms and logic ("why / what does X show / X vs Y") over trivia.

## Hard rule
Everything must come from the agent's source file only.

- Anything added from outside, even well-known facts, is tagged `[outside]`.
- Every fact line ends with a reference: `(S12)` means slide 12; `(p. 345)` is the printed page; `(pdf p. 4)` is used if no printed page is visible.
- Extract the text with markers (`=== [Slide N] ===` / `=== [PDF page N] ===`).
- Lecture slides are image-heavy, so extracted text misses tables, timelines, maps and labelled diagrams. For any slide whose text looks thin or refers to a figure, rasterize it and **look** at it:
  `pdftoppm -r 70 -png -f N -l M "<pdf>" /tmp/<agent>/s`
- Scanned PDFs need OCR first (`pdftoppm -r 200` + `tesseract`). Check that the content matches the expected topic; file names lie.

## Output: `kb/<slug>.md` with EXACTLY these sections

```
# <Title> — <source filename>
Scope: one line.

## Core concepts
5–10 bullets, one line each, mechanism-focused (cause → effect), each with ref.

## Key entities table
Columns adapted to the subject. For example:
- biology: | Species | Dates | Region | Key traits | Ref |
- history: | Event | Date | Actors | Why it matters | Ref |
- CS: | Algorithm | Complexity | When to use | Ref |
"—" when the source doesn't say.

## Comparisons drawn explicitly (X vs Y)
**X vs Y**: the difference(s) the source states. Ref.

## Hypotheses / debates   (skip if the subject has none)
**Claim**: evidence for; evidence against; ref.

## Likely exam traps
Look-alike terms, "first/oldest/only" claims, absolute words, confusable numbers, numbers that differ
between sources. One line each with the correct version + ref.

## Draft questions (closed formats)
8–12, mixing MC (4 options), select-all, matching, T/F and fill-in. For each: question, options, **Answer**,
a one-line why + ref, and which distractor is the trap.

## Short-answer questions (1 sentence)
3–5. Each: Q; **Model answer** (ONE sentence); **Must contain:** key terms; ref.
```

Length: dense, ~250–450 lines max, no fluff.

When done, the agent replies only with the file path plus its 3 highest-yield facts, one line each.

## After all KB agents finish: the orchestrator writes `kb/INDEX.md`
0. The instructor's exam topics **verbatim**, each mapped to KB files and to a topic letter (A, B, C…).
1. Priorities per topic (high / normal / low), with the reason.
2. A timeline or ordering of the material, if the subject has one.
3. Recurring concepts that appear in 3 or more files.
4. **Conflicts between sources**: what each source says, and which one the exam (or the instructor's own quiz) follows.

Also `kb/WEAK_SPOTS.md` (what the student got wrong on real quizzes) when there is evidence for it.
