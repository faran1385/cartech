import { useCallback, useEffect, useRef, useState } from "react";

const IDLE_MS = 2800;

/**
 * Whether the controls show. They stay while `held` (paused, a menu open) and
 * otherwise fade a few seconds after the last sign of life.
 */
export function useAutoHide(held: boolean) {
  const [awake, setAwake] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const wake = useCallback(() => {
    setAwake(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAwake(false), IDLE_MS);
  }, []);

  const sleep = useCallback(() => {
    clearTimeout(timer.current);
    setAwake(false);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { visible: held || awake, wake, sleep };
}
