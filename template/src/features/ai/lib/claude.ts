"use client";
/**
 * Minimal streaming client for the Claude Messages API, called straight from the browser.
 * The `anthropic-dangerous-direct-browser-access` header is required for browser calls; it is
 * fine here because the key belongs to the person using this browser and never leaves it
 * except to api.anthropic.com.
 */
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export class ClaudeError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

export async function streamClaude(opts: {
  apiKey: string;
  model: string;
  system: string;
  messages: ChatMessage[];
  maxTokens?: number;
  signal?: AbortSignal;
  onText: (chunk: string) => void;
}): Promise<void> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal: opts.signal,
    headers: {
      "content-type": "application/json",
      "x-api-key": opts.apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: opts.model,
      max_tokens: opts.maxTokens ?? 1024,
      system: opts.system,
      messages: opts.messages,
      stream: true,
    }),
  });

  if (!res.ok || !res.body) {
    let detail = "";
    try {
      detail = (await res.json())?.error?.message ?? "";
    } catch {}
    const hint =
      res.status === 401
        ? "The API key was rejected. Check it in AI settings."
        : res.status === 404
          ? "Model not found. Pick another model in AI settings."
          : res.status === 429
            ? "Rate limit or credit limit reached. Try again in a moment."
            : `Claude API error ${res.status}.`;
    throw new ClaudeError(detail ? `${hint} (${detail})` : hint, res.status);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    // SSE: events separated by blank lines; we only need the data: lines
    let idx: number;
    while ((idx = buf.indexOf("\n\n")) >= 0) {
      const event = buf.slice(0, idx);
      buf = buf.slice(idx + 2);
      for (const line of event.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const json = line.slice(5).trim();
        if (!json) continue;
        try {
          const data = JSON.parse(json);
          if (data.type === "content_block_delta" && data.delta?.type === "text_delta") opts.onText(data.delta.text);
          if (data.type === "error") throw new ClaudeError(data.error?.message ?? "Stream error");
        } catch (e) {
          if (e instanceof ClaudeError) throw e;
        }
      }
    }
  }
}
