import type { LessonSection } from "@/content/schema";
import { Architecture, OutageRisks, PageDown, PageLoad, TcpIp } from "./visuals/figures";

const R = "Example";

export const sections: LessonSection[] = [
  {
    id: "url-to-page",
    title: "From URL to page",
    blocks: [
      { kind: "bigIdea", text: "A page load is a chain: **find** the server (DNS), **connect** (TCP + TLS), **ask** (HTTP), then **render**. Each link can be slow or broken." },
      { kind: "visual", title: "Loading example.com", caption: "Every arrow is at least one network round trip. That is why distance matters more than bandwidth for small pages.", Component: PageLoad },
      {
        kind: "video",
        title: "How DNS Works",
        youtube: "https://www.youtube.com/watch?v=uOfonONtIuk",
        watchFor: "the chain from your **resolver** to the **root**, the **TLD** server and the domain's **authoritative** server, and how **caching** skips most of it.",
        credit: { by: "Computerphile", url: "https://www.youtube.com/watch?v=uOfonONtIuk" },
        ref: R,
      },
      {
        kind: "hooks",
        items: [{ name: "DNS", hook: "The internet's **contacts app**: you tap a name, it dials the number." }],
      },
    ],
  },
  {
    id: "layers",
    title: "Layers: each one does one job",
    blocks: [
      { kind: "visual", title: "TCP/IP model", caption: "On the way down each layer wraps the data in its own header; on the way up each layer removes its own.", Component: TcpIp },
      {
        kind: "compare",
        title: "TCP vs UDP",
        ref: R,
        left: { label: "TCP", points: ["Connection first (handshake)", "Ordered, retransmits lost packets", "Web pages, email, file transfer"] },
        right: { label: "UDP", points: ["No connection, just send", "No ordering or retransmission", "Video calls, games, DNS queries"] },
      },
      {
        kind: "analogy",
        title: "Parcels inside parcels",
        text: "HTTP writes the letter, TCP puts it in a numbered envelope, IP adds the street address, and the link layer is the truck. The receiver opens them in the reverse order.",
      },
    ],
  },
  {
    id: "latency",
    title: "Why pages are slow",
    blocks: [
      {
        kind: "formula",
        title: "Transfer time (rough model)",
        expr: ["time ≈ n · RTT + size / bandwidth"],
        legend: [
          { sym: "RTT", meaning: "round-trip time: there and back once" },
          { sym: "n", meaning: "round trips before data flows (DNS, TCP, TLS, request)" },
          { sym: "size", meaning: "bytes to download, in **bits** when bandwidth is in bits/s" },
        ],
        note: "Small files are dominated by **round trips**, large files by **bandwidth**.",
        ref: R,
      },
      {
        kind: "worked",
        title: "A 1 MB image",
        given: "size = 1 MB, bandwidth = 8 Mbit/s, RTT = 50 ms, n = 2",
        ref: R,
        steps: [
          { do: "Convert size to bits", math: "1 MB = 8 Mbit", why: "1 byte = 8 bits; mixing them up is the classic mistake." },
          { do: "Time on the wire", math: "8 Mbit / 8 Mbit/s = 1 s" },
          { do: "Time spent on round trips", math: "2 × 0.05 s = 0.1 s" },
          { do: "Add them", math: "1 s + 0.1 s = 1.1 s" },
        ],
        result: "≈ 1.1 s, mostly bandwidth. For a 10 KB file the round trips would dominate.",
      },
    ],
  },
  {
    id: "architecture",
    title: "Behind the server",
    blocks: [
      { kind: "visual", title: "A typical web app", caption: "Static files come from a CDN near the user; API calls go through a load balancer to identical app servers that share one database.", Component: Architecture },
      { kind: "visual", title: "Fault tree: the page doesn't load", caption: "OR = any child is enough; AND (arc) = all children must happen. Two app servers turn one failure into an AND.", Component: PageDown },
      { kind: "visual", title: "Which outages to prepare for first", caption: "Score = likelihood × impact.", Component: OutageRisks },
    ],
  },
  {
    id: "retries",
    title: "Failing well: retries",
    blocks: [
      { kind: "bigIdea", text: "Retrying instantly in a loop turns a small outage into a **traffic storm**. Wait longer after each failure: **exponential backoff**, plus random **jitter**." },
      {
        kind: "code",
        title: "Naive retry vs backoff",
        ref: R,
        variants: [
          {
            label: "Naive",
            lang: "python",
            code: "for attempt in range(5):\n    try:\n        return fetch(url)\n    except TimeoutError:\n        continue",
            marks: [{ line: 5, tone: "bad", note: "retries instantly" }],
          },
          {
            label: "Backoff + jitter",
            lang: "python",
            code: "for attempt in range(5):\n    try:\n        return fetch(url)\n    except TimeoutError:\n        time.sleep(0.1 * 2**attempt + random.random() * 0.1)",
            marks: [{ line: 5, tone: "good", note: "0.1, 0.2, 0.4 … s" }],
          },
        ],
        takeaway: "Jitter spreads clients out so they don't all retry at the same instant. Calling `fetch` with a timeout matters too: a request with no timeout can hang forever.",
      },
      {
        kind: "traps",
        items: [
          { trap: "\"More retries = more reliable.\"", truth: "Unbounded instant retries overload the server that is already struggling. Cap the attempts and back off.", ref: R },
          { trap: "\"Mbps and MB/s are the same.\"", truth: "Network speed is in **bits**; file size is in **bytes**. 8 Mbit/s moves 1 MB per second.", ref: R },
        ],
      },
    ],
  },
];
