import type { BlockPlugin, SourceRef } from "../types";
import { BlockTitle } from "../_shared";
import { RichText } from "@/shared/ui/RichText";
import { VideoPlayer } from "@/media/VideoPlayer";
import { toSeconds, youtubeId } from "@/media/time";

/**
 * A video clip with chapters, played in the app's own player.
 *
 *   { kind: "video", title: "TLS handshake, animated",
 *     youtube: "https://youtu.be/XXXXXXXXXXX", start: "2:10", end: "6:40",
 *     chapters: [{ at: "2:10", label: "ClientHello", note: "Client sends supported **cipher suites**" }],
 *     credit: { by: "Channel name", url: "https://…" } }
 *
 * Local file instead of YouTube: put it in public/videos/ and use `file: "/videos/name.mp4"`.
 * Chapter times are absolute positions in the video (not relative to `start`).
 * Pick SHORT clips (≤ 8 min) that show something text can't: an animation, a live demo, a process.
 */
export interface VideoBlock {
  kind: "video";
  title: string;
  /** YouTube URL or 11-char id */
  youtube?: string;
  /** path under public/, e.g. "/videos/sql-injection-demo.mp4" */
  file?: string;
  poster?: string;
  start?: string | number;
  end?: string | number;
  chapters?: { at: string | number; label: string; note?: string }[];
  /** what to watch for, shown above the player */
  watchFor?: string;
  /** required for third-party videos */
  credit?: { by: string; url?: string };
  ref?: SourceRef;
}

export const video: BlockPlugin<VideoBlock> = {
  kind: "video",
  Render: ({ block }) => {
    const ytId = block.youtube ? youtubeId(block.youtube) : undefined;
    const source = ytId ? ({ kind: "youtube", id: ytId } as const) : ({ kind: "file", src: block.file!, poster: block.poster } as const);
    return (
      <div>
        <BlockTitle title={block.title} refText={block.ref} label="Video" />
        {block.watchFor && (
          <p className="mb-3 mt-2 text-[15.5px] leading-relaxed text-ink">
            <span className="font-semibold">Watch for: </span>
            <RichText text={block.watchFor} />
          </p>
        )}
        <div className={block.watchFor ? "" : "mt-3"}>
          <VideoPlayer
            source={source}
            start={toSeconds(block.start)}
            end={toSeconds(block.end)}
            chapters={(block.chapters ?? []).map((c) => ({ at: toSeconds(c.at) ?? 0, label: c.label, note: c.note }))}
          />
        </div>
        {block.credit && (
          <p className="mt-2 text-xs text-ink-faint">
            Video:{" "}
            {block.credit.url ? (
              <a href={block.credit.url} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-ink-soft">
                {block.credit.by}
              </a>
            ) : (
              block.credit.by
            )}
          </p>
        )}
      </div>
    );
  },
  validate: (b) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    if (!!b.youtube === !!b.file) errors.push(`video "${b.title}": set exactly one of youtube / file`);
    if (b.youtube && !youtubeId(b.youtube)) errors.push(`video "${b.title}": can't read a YouTube id from "${b.youtube}"`);
    if (b.file && !b.file.startsWith("/")) errors.push(`video "${b.title}": file must be a path under public/, starting with "/"`);
    const s = toSeconds(b.start) ?? 0;
    const e = toSeconds(b.end);
    if (b.start !== undefined && toSeconds(b.start) === undefined) errors.push(`video "${b.title}": bad start time`);
    if (b.end !== undefined && e === undefined) errors.push(`video "${b.title}": bad end time`);
    if (e !== undefined && e <= s) errors.push(`video "${b.title}": end must be after start`);
    if (e !== undefined && e - s > 600) warnings.push(`video "${b.title}": clip is over 10 min; trim to the useful part`);
    b.chapters?.forEach((c) => {
      const at = toSeconds(c.at);
      if (at === undefined) errors.push(`video "${b.title}": bad chapter time "${c.at}"`);
      else if (at < s || (e !== undefined && at > e)) errors.push(`video "${b.title}": chapter "${c.label}" is outside the clip`);
    });
    if (b.youtube && !b.credit) warnings.push(`video "${b.title}": add credit for a third-party video`);
    return { errors, warnings };
  },
};
