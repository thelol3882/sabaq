import { BarChart, Flow, Timeline, Tree } from "@/visual-kit";

/** Illustrative only: the shape of the classic finding, not data from a specific paper. */
export const RetentionBars = () => (
  <BarChart
    unit="% recalled"
    max={100}
    bars={[
      { label: "Reread ×4", value: 40, note: "feels fluent" },
      { label: "Read + 3 tests", value: 61, tone: "brand", note: "feels harder" },
    ]}
  />
);

export const StudyLoop = () => (
  <Flow
    edgeLabels={["then", "instant", "missed →"]}
    steps={[
      { label: "Read section", sub: "big idea first" },
      { label: "Quiz yourself", sub: "recall, don't look", tone: "brand" },
      { label: "Feedback", sub: "why + trap", tone: "info" },
      { label: "Review queue", sub: "until 2 in a row", tone: "warn" },
    ]}
  />
);

export const Spacing = () => (
  <Timeline
    scale="linear"
    from={0}
    to={14}
    unit="days"
    ticks={[0, 3, 7, 14]}
    items={[
      { label: "Learn", start: 0, end: 0.6, tone: "brand", note: "module + quiz" },
      { label: "Review 1", start: 1, tone: "info", note: "next day" },
      { label: "Review 2", start: 3, tone: "info" },
      { label: "Review 3", start: 7, tone: "info" },
      { label: "Exam", start: 14, tone: "warn", uncertain: true },
    ]}
  />
);

export const BlockTree = () => (
  <Tree
    root={{
      label: "Module",
      tone: "brand",
      children: [
        { label: "Sections", children: [{ label: "Blocks" }, { label: "Figures", tone: "info" }] },
        { label: "Quiz", children: [{ label: "Questions" }, { label: "Review", tone: "warn", uncertain: true }] },
      ],
    }}
  />
);
