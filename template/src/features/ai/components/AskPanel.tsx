"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/cn";
import { MODELS } from "../lib/config";
import { useAiSettings } from "../lib/settings";
import { streamClaude, withImages, type ChatMessage } from "../lib/claude";
import { systemPrompt, type QuickPrompt } from "../lib/context";
import { AiSettingsForm } from "./AiSettingsForm";
import { tutorHistory, type ThreadAnchor } from "../lib/history";
import { Markdown } from "./Markdown";

/**
 * Inline tutor thread about one piece of content. `context` is the material the
 * question is about; it is sent with the first message only and kept in the thread.
 * Marked with data-ai-panel so page-level keyboard shortcuts ignore typing here.
 * The thread is saved to the course's tutor history under `threadId`, so reopening
 * the panel on the same block/question continues the conversation.
 */
export function AskPanel({
  title,
  context,
  prompts,
  onClose,
  className,
  threadId,
  threadTitle,
  anchor,
  images,
}: {
  title: string;
  context: string;
  prompts: QuickPrompt[];
  onClose: () => void;
  className?: string;
  threadId: string;
  /** what this thread is about, shown in Tutor history */
  threadTitle: string;
  anchor: ThreadAnchor;
  /** image URLs the tutor should see (attached to the first message of the thread) */
  images?: string[];
}) {
  const settings = useAiSettings();
  const saved = tutorHistory.get(threadId);
  const [thread, setThread] = useState<ChatMessage[]>(() => saved?.messages ?? []);
  const [shown, setShown] = useState<string[]>(() => saved?.shown ?? []); // what the user sees as their messages
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [thread, streaming]);

  const ask = async (text: string, label?: string) => {
    if (!text.trim() || streaming || !settings.apiKey) return;
    setError(null);
    const content = thread.length === 0 ? `${context}\n\n---\nStudent: ${text}` : text;
    const next: ChatMessage[] = [...thread, { role: "user", content }];
    setThread([...next, { role: "assistant", content: "" }]);
    setShown((s) => [...s, label ?? text]);
    setDraft("");
    setStreaming(true);
    abort.current = new AbortController();
    const shownNext = [...shown, label ?? text];
    let reply = "";
    const persist = () => {
      if (!reply) return;
      const prev = tutorHistory.get(threadId);
      tutorHistory.save({
        id: threadId,
        anchor,
        title: threadTitle,
        messages: [...next, { role: "assistant", content: reply }],
        shown: shownNext,
        model: settings.model,
        createdAt: prev?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      });
    };
    try {
      await streamClaude({
        apiKey: settings.apiKey,
        model: settings.model,
        system: systemPrompt(),
        messages: await withImages(next, images),
        signal: abort.current.signal,
        onText: (chunk) => {
          reply += chunk;
          setThread((t) => {
            const copy = [...t];
            const last = copy[copy.length - 1];
            copy[copy.length - 1] = { ...last, content: last.content + chunk };
            return copy;
          });
        },
      });
      persist();
    } catch (e) {
      if ((e as Error).name === "AbortError") persist(); // keep what arrived before Stop
      else {
        setError((e as Error).message);
        // drop the failed turn so the user can retry
        setThread(next.slice(0, -1));
        setShown((s) => s.slice(0, -1));
      }
    } finally {
      setStreaming(false);
      inputRef.current?.focus();
    }
  };

  const modelLabel = MODELS.find((m) => m.id === settings.model)?.label.split(" ·")[0] ?? settings.model;
  const userTurns = thread.filter((m) => m.role === "user").length;

  return (
    <div data-ai-panel className={cn("rounded-xl border border-brand/30 bg-surface shadow-[0_1px_0_rgba(0,0,0,0.02)]", className)}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="text-[14px] font-semibold text-ink">
          <span className="mr-2 text-brand">✦</span>
          {title}
        </p>
        <div className="flex items-center gap-3">
          {settings.apiKey && <span className="text-xs text-ink-faint">{modelLabel}</span>}
          {thread.length > 0 && !streaming && (
            <button
              type="button"
              onClick={() => {
                tutorHistory.remove(threadId);
                setThread([]);
                setShown([]);
                setError(null);
              }}
              className="rounded-md px-2 py-0.5 text-xs text-ink-faint hover:bg-subtle hover:text-ink"
            >
              New thread
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md px-2 py-0.5 text-ink-faint hover:bg-subtle hover:text-ink">
            ✕
          </button>
        </div>
      </div>

      <div className="px-5 py-4">
        {!settings.apiKey ? (
          <AiSettingsForm onSaved={() => inputRef.current?.focus()} />
        ) : (
          <>
            {thread.length > 0 && (
              <div className="mb-4 max-h-[460px] space-y-4 overflow-y-auto pr-1">
                {thread.map((m, i) =>
                  m.role === "user" ? (
                    <div key={i} className="flex justify-end">
                      <p className="max-w-[80%] rounded-xl rounded-br-sm bg-brand-soft px-3.5 py-2 text-[14.5px] text-ink">{shown[Math.floor(i / 2)]}</p>
                    </div>
                  ) : (
                    <div key={i}>
                      {m.content ? <Markdown text={m.content} /> : <Thinking />}
                    </div>
                  ),
                )}
                <div ref={bottom} />
              </div>
            )}

            {error && <p className="mb-3 rounded-lg bg-bad-soft px-3 py-2 text-[14px] text-bad">{error}</p>}

            {userTurns === 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {prompts.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    disabled={streaming}
                    onClick={() => ask(p.prompt, p.label)}
                    className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[13.5px] text-ink-soft transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand-strong disabled:opacity-50"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(draft);
                  }
                }}
                placeholder={userTurns ? "Ask a follow-up, or answer the question…" : "Or ask anything about this…"}
                className="max-h-40 min-h-[42px] flex-1 resize-y rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-[15px] text-ink placeholder:text-ink-faint"
              />
              {streaming ? (
                <button type="button" onClick={() => abort.current?.abort()} className="h-[42px] rounded-lg border border-line-strong px-4 text-[14px] text-ink-soft hover:bg-subtle">
                  Stop
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!draft.trim()}
                  onClick={() => ask(draft)}
                  className="h-[42px] rounded-lg bg-brand px-4 text-[14px] font-medium text-white hover:bg-brand-strong disabled:opacity-40"
                >
                  Ask
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-ink-faint">{images?.length ? "The tutor sees this picture and this part of the lesson." : "The tutor only sees this part of the lesson."} Check anything that matters against your slides.</p>
          </>
        )}
      </div>
    </div>
  );
}

function Thinking() {
  return (
    <span className="inline-flex gap-1 py-2" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-faint" style={{ animationDelay: `${i * 150}ms` }} />
      ))}
    </span>
  );
}
