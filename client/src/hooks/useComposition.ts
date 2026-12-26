import * as React from "react";

type UseCompositionOptions<T extends HTMLElement> = {
  onKeyDown?: React.KeyboardEventHandler<T>;
  onCompositionStart?: React.CompositionEventHandler<T>;
  onCompositionEnd?: React.CompositionEventHandler<T>;
};

/**
 * Wires IME composition events through to the caller's handlers.
 * The wrapping itself is intentionally transparent — callers (e.g. Input)
 * implement the actual "block Enter while composing" logic.
 */
export function useComposition<T extends HTMLInputElement | HTMLTextAreaElement>({
  onKeyDown,
  onCompositionStart,
  onCompositionEnd,
}: UseCompositionOptions<T>) {
  return {
    onCompositionStart: (e: React.CompositionEvent<T>) => onCompositionStart?.(e),
    onCompositionEnd: (e: React.CompositionEvent<T>) => onCompositionEnd?.(e),
    onKeyDown: (e: React.KeyboardEvent<T>) => onKeyDown?.(e),
  };
}
