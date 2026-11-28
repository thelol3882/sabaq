# Example: How the web works (sample course)

A neutral sample that shows the CS-oriented building blocks in one module. The content is general knowledge with `ref: "Example"`; a real course cites its lecture slides instead.

Uses: a `SequenceDiagram` (DNS + HTTP), `Layers` (TCP/IP), a `formula` + `worked` example (transfer time), an architecture `Diagram` with cache and database shapes, a fault `Tree` with AND/OR gates, a `RiskMatrix`, a `code` block (naive retry vs exponential backoff), a `video` without chapters (no verified timestamps were available), and the `order`, `calc` and `spot` question types.

```
../../scripts/init-course.sh /tmp/web --example web-basics
cd /tmp/web && npm install && npm run app
```
