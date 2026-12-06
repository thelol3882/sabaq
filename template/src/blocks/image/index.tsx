import type { BlockPlugin } from "../types";
import type { ImageBlock } from "./types";
import { ImageView } from "./ImageView";

export type { ImageBlock, ImageItem, ImagePin } from "./types";

export const image: BlockPlugin<ImageBlock> = {
  kind: "image",
  Render: ImageView,
  validate: (b) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    if (!b.images.length) errors.push("needs at least one image");
    if (b.images.length > 3) warnings.push("more than 3 images get cramped: split into two blocks");
    if (b.layout === "side" && b.images.length > 1) errors.push('layout "side" takes exactly one image');
    for (const img of b.images) {
      if (!img.src.startsWith("/")) errors.push(`src "${img.src}" must be a path under public/, starting with "/"`);
      if (!img.alt.trim()) errors.push(`image ${img.src} needs alt text`);
      for (const p of img.pins ?? []) {
        if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) errors.push(`pin "${p.label}" on ${img.src}: x and y are fractions between 0 and 1`);
        if (!p.label.trim()) errors.push(`a pin on ${img.src} has no label`);
      }
    }
    for (const img of b.images)
      if ((img.pins?.length ?? 0) > 8) warnings.push(`${img.src} has ${img.pins!.length} pins: more than 8 crowds the picture, keep the ones the lesson names`);
    if (b.images.length > 1 && b.images.some((i) => !i.label)) warnings.push("label each image when showing several");
    return { errors, warnings };
  },
};
