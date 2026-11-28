# Learning design: why the app works the way it does

These are the principles behind the template's behaviour. Keep them when changing features.

| Principle | In the app |
|---|---|
| **Retrieval practice**: recalling strengthens memory more than rereading | Every module ends in a quiz; Review and Mixed practice are recall-only |
| **Immediate, explanatory feedback** | After each answer: why it's right, what the trap was, the source |
| **Errors are useful when corrected** | Misses come back once at the end of the session (second chance) |
| **Mastery criterion**: one success can be luck | A question leaves Review after `learnedStreak` (2) correct answers in a row |
| **Spacing** | Review is a small daily queue rather than a re-read of whole modules |
| **Interleaving**: mixed topics train choosing the right idea | Mixed practice shuffles across modules |
| **Self-explanation / generation** | One-sentence short answers, self-graded against a must-contain checklist |
| **Dual coding**: words plus pictures | ≥1 figure per module, as schematics that show mechanisms |
| **Concrete hooks for arbitrary facts** | `hooks` blocks: a one-step link from the name itself to the fact |
| **Reduce extraneous load** | Calm light palette, one question at a time, colour only on actions and state, no decoration |

## Content rules that follow from this
- Teach mechanisms first, because a "because" gives recall a path to follow.
- Every question maps to one lesson idea, and the lesson teaches everything the quiz asks.
- Distractors are real look-alikes, and the `trap` text names the confusion.
- Source conflicts are taught explicitly (a `traps` block plus a `conflict` question), never silently resolved.
- Only short answers are self-graded. Everything else is auto-graded, so the score stays honest.

## UX rules
- Desktop-first, with keyboard flow: 1–9 to pick, Enter to submit or continue.
- Progress is visible but quiet: section ticks, module bars, and a review count in the sidebar.
- No account and no server: localStorage, with export and import for moving between machines.
