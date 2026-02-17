import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';

interface TooltipState {
  visible: boolean;
  label: string;
  value: string | number;
  x: number;
  y: number;
}

interface TooltipContextValue {
  show: (payload: Omit<TooltipState, 'visible'>) => void;
  hide: () => void;
  state: TooltipState;
}

const SvgTooltipContext = createContext<TooltipContextValue | null>(null);

export function SvgTooltipProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TooltipState>({
    visible: false,
    label: '',
    value: '',
    x: 0,
    y: 0,
  });
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<Omit<TooltipState, 'visible'> | null>(null);

  const flush = useCallback(() => {
    if (!pendingRef.current) return;
    const payload = pendingRef.current;
    pendingRef.current = null;
    setState({ ...payload, visible: true });
  }, []);

  const show = useCallback(
    (payload: Omit<TooltipState, 'visible'>) => {
      pendingRef.current = payload;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          flush();
        });
      }
    },
    [flush]
  );

  const hide = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingRef.current = null;
    setState((prev) => ({ ...prev, visible: false }));
  }, []);

  const value = useMemo<TooltipContextValue>(
    () => ({
      show,
      hide,
      state,
    }),
    [state, show, hide]
  );

  return <SvgTooltipContext.Provider value={value}>{children}</SvgTooltipContext.Provider>;
}

export function useSvgTooltip() {
  const ctx = useContext(SvgTooltipContext);
  if (!ctx) {
    throw new Error('useSvgTooltip must be used within SvgTooltipProvider');
  }
  return ctx;
}

export function SvgTooltipLayer() {
  const ctx = useContext(SvgTooltipContext);
  if (!ctx) return null;
  const { state } = ctx;
  if (!state.visible) return null;

  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: state.x + 12, y: state.y + 12 });

  useLayoutEffect(() => {
    if (!tooltipRef.current) return;
    const rect = tooltipRef.current.getBoundingClientRect();
    const padding = 8;
    const offset = 12;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    let x = state.x + offset;
    let y = state.y + offset;
    if (x + rect.width + padding > viewportW) x = viewportW - rect.width - padding;
    if (y + rect.height + padding > viewportH) y = viewportH - rect.height - padding;
    if (x < padding) x = padding;
    if (y < padding) y = padding;
    setPos({ x, y });
  }, [state.x, state.y, state.label, state.value]);

  return (
    <div
      ref={tooltipRef}
      className="svg-tooltip"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
      }}
      role="tooltip"
    >
      <div className="svg-tooltip-label">{state.label}</div>
      <div className="svg-tooltip-value">{state.value}</div>
    </div>
  );
}
