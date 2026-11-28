import { RichText } from "@/shared/ui/RichText";

/** Tiny markdown for tutor replies: paragraphs, - / 1. lists, ``` code, **bold**, `code`. */
export function Markdown({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const lines = text.replace(/\r/g, "").split("\n");
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      out.push(
        <pre key={k++} className="overflow-x-auto rounded-lg bg-subtle px-4 py-3 font-mono text-[13.5px] leading-relaxed text-ink">
          {code.join("\n")}
        </pre>,
      );
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      const Tag = ordered ? "ol" : "ul";
      out.push(
        <Tag key={k++} className={ordered ? "list-decimal space-y-1 pl-5" : "list-disc space-y-1 pl-5"}>
          {items.map((t, j) => (
            <li key={j}>
              <RichText text={t.replace(/^#+\s*/, "")} />
            </li>
          ))}
        </Tag>,
      );
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !lines[i].startsWith("```") && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) para.push(lines[i++]);
    out.push(
      <p key={k++}>
        <RichText text={para.join(" ").replace(/^#+\s*/, "")} />
      </p>,
    );
  }
  return <div className="space-y-2.5 text-[15.5px] leading-relaxed text-ink">{out}</div>;
}
