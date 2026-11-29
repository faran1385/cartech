"use client";

import { useCallback, useEffect, useState } from "react";

/** Seconds left, ticking down to 0. `restart` sets a new wait. */
export function useCountdown(initialSeconds: number) {
  const [left, setLeft] = useState(initialSeconds);
  const running = left > 0;

  useEffect(() => {
    if (!running) return;
    // Measured against the clock: background tabs slow timers down.
    let last = Date.now();
    const timer = window.setInterval(() => {
      const passed = Math.floor((Date.now() - last) / 1000);
      if (passed < 1) return;
      last += passed * 1000;
      setLeft((value) => Math.max(0, value - passed));
    }, 250);
    return () => window.clearInterval(timer);
  }, [running]);

  const restart = useCallback((seconds: number) => setLeft(seconds), []);

  return { left, restart };
}
