import { Diagram, Layers, RiskMatrix, SequenceDiagram, Tree } from "@/visual-kit";

export const PageLoad = () => (
  <SequenceDiagram
    actors={[
      { id: "b", label: "Browser", tone: "brand" },
      { id: "d", label: "DNS resolver", tone: "info" },
      { id: "s", label: "Web server" },
    ]}
    steps={[
      { from: "b", to: "d", label: "Where is example.com?" },
      { from: "d", to: "b", label: "93.184.215.14", sub: "cached for its TTL", dashed: true },
      { from: "b", to: "s", label: "TCP handshake", sub: "SYN, SYN-ACK, ACK" },
      { note: "TLS handshake: agree on keys, check the certificate", over: ["b", "s"] },
      { from: "b", to: "s", label: "GET / HTTP/1.1" },
      { from: "s", to: "b", label: "200 OK + HTML", dashed: true },
      { from: "b", to: "b", label: "parse, fetch CSS/JS/images, render" },
    ]}
  />
);

export const TcpIp = () => (
  <Layers
    layers={[
      { label: "Application", sub: "HTTP, DNS, SMTP", tone: "brand" },
      { label: "Transport", sub: "TCP (reliable), UDP (fast)", tone: "info" },
      { label: "Internet", sub: "IP addresses and routing", tone: "warn" },
      { label: "Link", sub: "Ethernet, Wi-Fi", tone: "neutral" },
    ]}
    arrows={[
      { from: 0, to: 3, label: "send: add a header" },
      { from: 3, to: 0, label: "receive: strip it" },
    ]}
  />
);

export const Architecture = () => (
  <Diagram
    cols={5}
    rows={3}
    nodes={[
      { id: "u", label: "Browser", shape: "round", col: 0, row: 1, tone: "brand" },
      { id: "cdn", label: "CDN", sub: "static files", col: 1, row: 0 },
      { id: "lb", label: "Load balancer", col: 1.6, row: 1, tone: "info" },
      { id: "a1", label: "App server 1", col: 2.9, row: 0.5 },
      { id: "a2", label: "App server 2", col: 2.9, row: 1.5 },
      { id: "c", label: "Cache", col: 4, row: 0.4, tone: "warn" },
      { id: "db", label: "Database", shape: "db", col: 4, row: 1.6, tone: "good" },
    ]}
    edges={[
      { from: "u", to: "cdn", label: "CSS, JS" },
      { from: "u", to: "lb", label: "API" },
      { from: "lb", to: "a1" },
      { from: "lb", to: "a2" },
      { from: "a1", to: "c", dashed: true },
      { from: "a1", to: "db" },
      { from: "a2", to: "db" },
    ]}
  />
);

export const PageDown = () => (
  <Tree
    root={{
      label: "Page doesn't load",
      tone: "bad",
      gate: "or",
      children: [
        { label: "DNS fails", sub: "wrong record, expired domain" },
        {
          label: "No app server answers",
          gate: "and",
          children: [{ label: "Server 1 down" }, { label: "Server 2 down" }],
        },
        { label: "Bad deploy", sub: "crashes on start" },
      ],
    }}
  />
);

export const OutageRisks = () => (
  <RiskMatrix
    items={[
      { label: "Database disk full", likelihood: 3, impact: 5 },
      { label: "TLS certificate expires", likelihood: 2, impact: 4 },
      { label: "Traffic spike", likelihood: 4, impact: 3 },
      { label: "Typo in a config file", likelihood: 3, impact: 2 },
    ]}
  />
);
