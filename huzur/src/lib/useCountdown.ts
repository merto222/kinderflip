import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Pausable countdown based on wall-clock time, so it stays accurate even if
 * JS timers are throttled (e.g. when the screen locks).
 */
export function useCountdown(totalSec: number, onDone?: () => void) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef<number | null>(null);
  const base = useRef(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!running) return;
    startedAt.current = Date.now();
    const id = setInterval(() => {
      const e = base.current + (Date.now() - (startedAt.current ?? Date.now())) / 1000;
      if (e >= totalSec) {
        startedAt.current = null; // prevent cleanup from adding time past the end
        base.current = totalSec;
        setElapsed(totalSec);
        setRunning(false);
        doneRef.current?.();
      } else {
        setElapsed(e);
      }
    }, 250);
    return () => {
      clearInterval(id);
      if (startedAt.current) base.current += (Date.now() - startedAt.current) / 1000;
      startedAt.current = null;
    };
  }, [running, totalSec]);

  const reset = useCallback(() => {
    setRunning(false);
    base.current = 0;
    setElapsed(0);
  }, []);

  return {
    running,
    elapsed: Math.min(elapsed, totalSec),
    remaining: Math.max(0, totalSec - elapsed),
    progress: totalSec ? Math.min(1, elapsed / totalSec) : 0,
    finished: elapsed >= totalSec && totalSec > 0,
    start: () => setRunning(true),
    pause: () => setRunning(false),
    toggle: () => setRunning((r) => !r),
    reset,
  };
}
