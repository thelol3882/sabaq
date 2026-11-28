"use client";
/**
 * A tiny engine interface so one control bar can drive different video backends.
 * Add a backend (Vimeo, HLS…) by implementing VideoEngine and choosing it in VideoPlayer.
 */
export interface VideoEngine {
  play(): void;
  pause(): void;
  seek(sec: number): void;
  time(): number;
  duration(): number;
  setRate(r: number): void;
  playing(): boolean;
  destroy(): void;
}

export function html5Engine(el: HTMLVideoElement): VideoEngine {
  return {
    play: () => void el.play(),
    pause: () => el.pause(),
    seek: (s) => {
      el.currentTime = s;
    },
    time: () => el.currentTime,
    duration: () => (Number.isFinite(el.duration) ? el.duration : 0),
    setRate: (r) => {
      el.playbackRate = r;
    },
    playing: () => !el.paused && !el.ended,
    destroy: () => {},
  };
}

/* ---------- YouTube IFrame API ---------- */

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(s: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  setPlaybackRate(r: number): void;
  getPlayerState(): number;
  destroy(): void;
}
declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, opts: unknown) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve();
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

/** Mounts a YouTube player (no native controls) into `host`. Resolves when it is ready. */
export async function youtubeEngine(host: HTMLElement, id: string, start = 0): Promise<VideoEngine> {
  await loadYouTubeApi();
  return new Promise((resolve) => {
    const p: YTPlayer = new window.YT!.Player(host, {
      videoId: id,
      host: "https://www.youtube-nocookie.com",
      width: "100%",
      height: "100%",
      playerVars: { controls: 0, rel: 0, modestbranding: 1, playsinline: 1, disablekb: 1, start: Math.floor(start) },
      events: {
        onReady: () =>
          resolve({
            play: () => p.playVideo(),
            pause: () => p.pauseVideo(),
            seek: (s) => p.seekTo(s, true),
            time: () => p.getCurrentTime() ?? 0,
            duration: () => p.getDuration() ?? 0,
            setRate: (r) => p.setPlaybackRate(r),
            playing: () => p.getPlayerState() === 1,
            destroy: () => p.destroy(),
          }),
      },
    });
  });
}
