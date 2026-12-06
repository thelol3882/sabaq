import type { SourceRef } from "../types";

/**
 * Pictures from the course itself: lecture slides, textbook figures, photos, screenshots, maps.
 *
 * One image:          { kind: "image", title, images: [{ src, alt }] }
 * Compare 2–3:        images: [{ src, alt, label: "HTTP/1.1" }, { src, alt, label: "HTTP/2" }]
 * Text beside it:     layout: "side"  (image on the left, "look for" + pin legend on the right)
 * Labelled points:    pins: [{ x: 0.42, y: 0.18, label: "Status line" }]  (x/y = fraction of width/height)
 *                     The reader can hide the labels and test themselves; a pin shows its label when clicked.
 *
 *   { kind: "image", title: "One page load, two protocols", ref: "L4 S12, S13",
 *     images: [{ src: "/slides/l4-s12.jpg", alt: "Waterfall of six sequential requests", label: "HTTP/1.1" },
 *              { src: "/slides/l4-s13.jpg", alt: "Waterfall of six multiplexed requests", label: "HTTP/2" }],
 *     lookFor: ["requests **waiting in line** on the left", "all requests on **one connection** on the right"],
 *     credit: { by: "Lecture 4 slides" } }
 *
 * Files live in public/ (e.g. public/slides/). Click an image to open the full-screen viewer
 * (zoom, pan, arrows between images, labels on/off, and the tutor, who sees the picture itself).
 * Course slides and book figures belong in the course app only: never commit them to a public repo.
 */
export interface ImagePin {
  /** 0–1, fraction of the image width from the left */
  x: number;
  /** 0–1, fraction of the image height from the top */
  y: number;
  label: string;
}

export interface ImageItem {
  /** path under public/, e.g. "/slides/l18-s24.png" */
  src: string;
  /** what the picture shows (screen readers, the viewer, and the tutor's context) */
  alt: string;
  /** short label under this image when there are several */
  label?: string;
  pins?: ImagePin[];
}

export interface ImageBlock {
  kind: "image";
  title: string;
  images: ImageItem[];
  /** "wide" (default): images across the full width. "side": one image with the notes beside it. */
  layout?: "wide" | "side";
  /** what the reader should notice in the picture */
  lookFor?: string[];
  caption?: string;
  credit?: { by: string; url?: string };
  ref?: SourceRef;
}
