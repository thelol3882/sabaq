"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Lets a block open the tutor from inside itself (e.g. the image viewer's ✦ button).
 * The lesson page provides it per block, so the thread is the same one as the block's margin ✦.
 * Outside a lesson (no provider) blocks simply don't show their own Ask buttons.
 */
export interface BlockAsk {
  renderPanel: (p: { onClose: () => void; className?: string }) => ReactNode;
}

export const BlockAskContext = createContext<BlockAsk | null>(null);
export const useBlockAsk = () => useContext(BlockAskContext);
