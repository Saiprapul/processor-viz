import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type FlowMode = 'instant' | 'step' | 'run';

export interface FlowController {
  running: boolean;
  stepIndex: number;
  speed: number; // multiplier: 0.25x -> 2x
  maxSteps: number;
  mode: FlowMode;
  activeElements: string[];
  step: () => void;
  toggleRun: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  isHighlighted: (elementId: string) => boolean;
}

interface FlowOptions {
  maxSteps?: number;
  highlightMode?: 'accumulate' | 'focus';
  baseIntervalMs?: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function useFlowController(sequence: string[][], options: FlowOptions = {}): FlowController {
  const steps = options.maxSteps ?? sequence.length;
  const highlightMode = options.highlightMode ?? 'focus';
  const baseIntervalMs = options.baseIntervalMs ?? 900;
  const [stepIndex, setStepIndex] = useState(-1);
  const [running, setRunning] = useState(false);
  const [speed, setSpeedState] = useState(1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const mode: FlowMode = running ? 'run' : stepIndex >= 0 ? 'step' : 'instant';

  const activeElements = useMemo(() => {
    if (mode === 'instant') return sequence.flat();
    if (stepIndex < 0 || stepIndex >= sequence.length) return [];
    if (highlightMode === 'focus') return sequence[stepIndex] ?? [];
    return sequence.slice(0, stepIndex + 1).flat();
  }, [mode, stepIndex, sequence, highlightMode]);

  const step = useCallback(() => {
    setRunning(false);
    clearTimer();
    setStepIndex((prev) => {
      const next = prev + 1;
      return next >= steps ? steps - 1 : next;
    });
  }, [steps, clearTimer]);

  const toggleRun = useCallback(() => {
    setRunning((prev) => {
      const next = !prev;
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setRunning(false);
    clearTimer();
    setStepIndex(-1);
  }, [clearTimer]);

  const setSpeed = useCallback((value: number) => {
    setSpeedState(clamp(value, 0.25, 2));
  }, []);

  useEffect(() => {
    if (running) {
      if (stepIndex < 0) {
        setStepIndex(0);
      }
      clearTimer();
      const interval = baseIntervalMs / speed;
      intervalRef.current = setInterval(() => {
        setStepIndex((prev) => {
          const next = prev + 1;
          if (next >= steps) return 0;
          return next;
        });
      }, interval);
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [running, speed, steps, baseIntervalMs, clearTimer, stepIndex]);

  useEffect(() => {
    if (steps <= 0) {
      setStepIndex(-1);
      return;
    }
    if (stepIndex >= steps) {
      setStepIndex(steps - 1);
    }
  }, [steps, stepIndex]);

  const isHighlighted = useCallback(
    (elementId: string) => {
      if (mode === 'instant') return true;
      return activeElements.includes(elementId);
    },
    [mode, activeElements]
  );

  return {
    running,
    stepIndex,
    speed,
    maxSteps: steps,
    mode,
    activeElements,
    step,
    toggleRun,
    reset,
    setSpeed,
    isHighlighted,
  };
}
