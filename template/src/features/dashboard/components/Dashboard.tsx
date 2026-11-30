"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { modules, allQuestions } from "@/content/registry";
import { useProgress, useHydrated, weakQuestions, moduleCompletion } from "@/features/progress/hooks";
import { progressStore } from "@/features/progress/lib/progress-store";
import { Card } from "@/shared/ui/Card";
import { Badge } from "@/shared/ui/Badge";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { course } from "@/course.config";
import { AiSettingsForm, useAiSettings } from "@/features/ai";
import { useAllQuestionRefs } from "@/features/ai/lib/generated";

export function Dashboard() {
  const state = useProgress();
  const hydrated = useHydrated();
  const refs = useAllQuestionRefs();
  const weak = hydrated ? weakQuestions(state, refs).length : 0;
  const ready = modules.filter((m) => m.status === "ready");
  const totalSections = ready.reduce((n, m) => n + m.sections.length, 0);
  const readSections = hydrated ? ready.reduce((n, m) => n + moduleCompletion(state, m).sectionsRead, 0) : 0;
  const answered = hydrated ? Object.keys(state.questions).length : 0;
  const totalQuestions = allQuestions().length;

  return (
    <div>
      <header className="mb-10">
        <h1 className="text-[34px] font-semibold tracking-tight text-ink">Overview</h1>
        <p className="mt-2 max-w-[640px] text-[16.5px] leading-relaxed text-ink-soft">
          Read a module, mark each section once it makes sense, then recall it in the quiz. Missed questions go to
          Review — clear them until each one is right twice in a row.
        </p>
      </header>

      <div className="mb-10 grid grid-cols-3 gap-4">
        <Stat label="Sections understood" value={`${readSections} / ${totalSections}`} progress={totalSections ? readSections / totalSections : 0} />
        <Stat label="Questions attempted" value={`${answered} / ${totalQuestions}`} progress={totalQuestions ? answered / totalQuestions : 0} />
        <Card className="flex flex-col justify-between px-6 py-5">
          <div>
            <p className="text-sm text-ink-faint">Weak spots to clear</p>
            <p className="mt-1 text-[28px] font-semibold text-ink">{weak}</p>
          </div>
          <div className="mt-3 flex gap-2">
            <ButtonLink href="/review/" className="flex-1" variant={weak ? "primary" : "secondary"}>
              Review
            </ButtonLink>
            <ButtonLink href="/practice/" variant="secondary" className="flex-1">
              Mixed
            </ButtonLink>
          </div>
        </Card>
      </div>

      <h2 className="mb-4 text-[20px] font-semibold text-ink">Exam topics</h2>
      <div className="grid grid-cols-3 gap-4">
        {modules.map((m) => {
          const c = moduleCompletion(state, m);
          const frac = c.sectionsTotal ? c.sectionsRead / c.sectionsTotal : 0;
          return (
            <Link key={m.id} href={`/modules/${m.id}/`} className="group">
              <Card className="flex h-full flex-col px-6 py-5 transition-colors group-hover:border-brand/40">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink-faint">{String(m.order).padStart(2, "0")}</span>
                  {m.status === "stub" ? (
                    <Badge>Coming soon</Badge>
                  ) : hydrated && c.bestScore !== undefined ? (
                    <Badge tone={c.bestScore >= 0.8 ? "good" : "warn"}>Best {Math.round(c.bestScore * 100)}%</Badge>
                  ) : (
                    <Badge tone="brand">{m.estMinutes} min</Badge>
                  )}
                </div>
                <h3 className="mt-3 text-[17px] font-semibold leading-snug text-ink group-hover:text-brand-strong">
                  {m.title}
                </h3>
                <p className="mt-1 flex-1 text-[14.5px] leading-snug text-ink-soft">{m.subtitle}</p>
                <ProgressBar value={hydrated ? frac : 0} className="mt-4" />
                <p className="mt-1.5 text-xs text-ink-faint">
                  {hydrated ? c.sectionsRead : 0}/{c.sectionsTotal} sections · {m.quiz.length} questions
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      <AiTutorSettings />
      <DataControls />
    </div>
  );
}

function Stat({ label, value, progress }: { label: string; value: string; progress: number }) {
  return (
    <Card className="px-6 py-5">
      <p className="text-sm text-ink-faint">{label}</p>
      <p className="mt-1 text-[28px] font-semibold text-ink">{value}</p>
      <ProgressBar value={progress} className="mt-3" />
    </Card>
  );
}

/** Claude API key for the tutor (✦ Ask on blocks, sections and quiz answers). */
function AiTutorSettings() {
  const s = useAiSettings();
  return (
    <div className="mt-14 rounded-2xl border border-line bg-surface px-7 py-6">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-[17px] font-semibold text-ink">
          <span className="mr-2 text-brand">✦</span>AI tutor
        </h2>
        <span className={s.apiKey ? "rounded-md bg-good-soft px-2 py-0.5 text-xs font-medium text-good" : "rounded-md bg-subtle px-2 py-0.5 text-xs text-ink-faint"}>
          {s.apiKey ? "connected" : "off"}
        </span>
      </div>
      <p className="mb-4 text-[14.5px] leading-relaxed text-ink-soft">
        Hover any block and press <span className="font-medium text-ink">✦ Ask</span> to get it explained another way, with an analogy, or as a quick
        quiz. After a quiz answer, ask why it was right or wrong.
      </p>
      <AiSettingsForm compact />
      <p className="mt-2 text-xs text-ink-faint">Your key is stored only in this browser and sent only to api.anthropic.com.</p>
    </div>
  );
}

/** Backup / restore / reset of the localStorage progress. */
function DataControls() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const download = () => {
    const blob = new Blob([progressStore.exportJson()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${course.storageKey.split(".")[0]}-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
      <p className="text-sm text-ink-faint">
        Progress is saved in this browser (localStorage). {msg && <span className="text-ink-soft">{msg}</span>}
      </p>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={download}>
          Export progress
        </Button>
        <Button variant="ghost" onClick={() => fileRef.current?.click()}>
          Import
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (confirm("Reset all progress? This cannot be undone.")) {
              progressStore.resetAll();
              setMsg("Progress reset.");
            }
          }}
        >
          Reset
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const ok = progressStore.importJson(await f.text());
            setMsg(ok ? "Progress imported." : "That file isn't a valid progress export.");
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
