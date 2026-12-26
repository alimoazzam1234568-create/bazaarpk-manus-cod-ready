import { useRef } from "react";

/**
 * Returns a stable function identity that always calls the latest
 * implementation of `fn`. Safe to use in effect dependency arrays.
 */
export function usePersistFn<T extends (...args: never[]) => unknown>(fn: T): T {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const persistFn = useRef((...args: Parameters<T>) => fnRef.current(...args));
  return persistFn.current as T;
}
