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

/** What the API accepts: plain text, or text plus images (sent with the first message about a picture). */
export type ContentPart =
  | { type: "text"; text: string }
  | { type: "image"; source: { type: "base64"; media_type: string; data: string } };
export interface ApiMessage {
  role: "user" | "assistant";
  content: string | ContentPart[];
}

const imageCache = new Map<string, Promise<ContentPart>>();
const MAX_EDGE = 1568; // larger images are downscaled by the API anyway; shrinking first saves tokens

/** Load a same-origin image and turn it into a base64 image part (downscaled to ≤1568px). */
function loadImagePart(url: string): Promise<ContentPart> {
  let p = imageCache.get(url);
  if (!p) {
    p = (async () => {
      const blob = await (await fetch(url)).blob();
      const bitmap = await createImageBitmap(blob);
      const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
      return { type: "image", source: { type: "base64", media_type: "image/jpeg", data: dataUrl.split(",")[1] } } as ContentPart;
    })();
    p.catch(() => imageCache.delete(url));
    imageCache.set(url, p);
  }
  return p;
}

/**
 * Attach images to the first user message of a thread. Threads are stored as text only
 * (images would fill localStorage), so the pictures are re-attached on every request.
 */
export async function withImages(messages: ChatMessage[], urls?: string[]): Promise<ApiMessage[]> {
  if (!urls?.length || !messages.length) return messages;
  const parts = await Promise.all(urls.map(loadImagePart));
  const [first, ...rest] = messages;
  return [{ role: first.role, content: [...parts, { type: "text", text: first.content }] }, ...rest];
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
  messages: ApiMessage[];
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
