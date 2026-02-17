import type { Bit } from '../../sim/types';
import { useSvgTooltip } from './SvgTooltip';

interface WireProps {
  id: string;
  d: string;
  on: Bit;
  label?: string;
  value?: string | number;
  highlighted?: boolean;
}

export function Wire({ id, d, on, label, value, highlighted = true }: WireProps) {
  const { show, hide } = useSvgTooltip();
  const active = on === 1;
  const tooltipValue = value ?? on;

  const showTooltip = (x: number, y: number) => {
    if (!label) return;
    show({ label, value: tooltipValue, x, y });
  };

  return (
    <g
      className="signal-wire-group"
      data-signal-id={id}
      tabIndex={0}
      role="img"
      aria-label={label ? `${label}: ${tooltipValue}` : 'wire'}
      onMouseMove={(e) => showTooltip(e.clientX, e.clientY)}
      onMouseEnter={(e) => showTooltip(e.clientX, e.clientY)}
      onMouseLeave={hide}
      onFocus={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        showTooltip(rect.left + rect.width / 2, rect.top);
      }}
      onBlur={hide}
    >
      {label && <title>{`${label}: ${tooltipValue}`}</title>}
      {active && (
        <path
          d={d}
          fill="none"
          className={`signal-wire-glow ${highlighted ? 'signal-glow-strong' : 'signal-glow-soft'} ${active && highlighted ? 'signal-pulse' : ''}`}
        />
      )}
      <path
        d={d}
        fill="none"
        className={`signal-wire ${active ? 'signal-on' : 'signal-off'} ${highlighted ? 'signal-highlight' : 'signal-quiet'} ${active && highlighted ? 'signal-travel' : ''}`}
      />
      <path d={d} fill="none" className="signal-wire-hit" />
    </g>
  );
}
