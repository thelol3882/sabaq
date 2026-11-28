"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/Button";
import { MODELS } from "../lib/config";
import { clearAiSettings, saveAiSettings, useAiSettings } from "../lib/settings";

/** Key + model form. Used inline in the Ask panel (first use) and on the Overview page. */
export function AiSettingsForm({ onSaved, compact }: { onSaved?: () => void; compact?: boolean }) {
  const s = useAiSettings();
  const [key, setKey] = useState("");
  const [model, setModel] = useState(s.model);
  const has = !!s.apiKey;

  return (
    <div className="space-y-3">
      {!compact && (
        <p className="text-[14.5px] leading-relaxed text-ink-soft">
          The tutor calls Claude with <span className="font-medium text-ink">your own API key</span>. It is stored only in this browser
          (localStorage) and sent only to api.anthropic.com. Get one at console.anthropic.com.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder={has ? `Key saved (…${s.apiKey.slice(-4)}). Paste a new one to replace` : "sk-ant-…"}
          value={key}
          onChange={(e) => setKey(e.target.value)}
          className="min-w-[280px] flex-1 rounded-lg border border-line-strong bg-surface px-3 py-2 font-mono text-[13.5px] text-ink placeholder:font-sans placeholder:text-ink-faint"
        />
        <select
          value={model}
          onChange={(e) => {
            setModel(e.target.value);
            if (has) saveAiSettings({ model: e.target.value });
          }}
          className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-[14px] text-ink"
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        <Button
          disabled={!key.trim() && !has}
          onClick={() => {
            saveAiSettings({ ...(key.trim() ? { apiKey: key.trim() } : {}), model });
            setKey("");
            onSaved?.();
          }}
        >
          Save
        </Button>
        {has && (
          <Button variant="ghost" onClick={clearAiSettings}>
            Remove key
          </Button>
        )}
      </div>
    </div>
  );
}
