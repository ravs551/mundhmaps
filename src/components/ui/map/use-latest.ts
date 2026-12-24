import { useLayoutEffect, useRef } from "react";

/** The newest value, for listeners that shouldn't be attached again. */
export function useLatest<T>(value: T) {
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  });
  return latest;
}
