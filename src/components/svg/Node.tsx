import type { Bit } from '../../sim/types';
import { useSvgTooltip } from './SvgTooltip';

interface NodeProps {
  id: string;
  cx: number;
  cy: number;
  on: Bit;
  label?: string;
  value?: string | number;
  highlighted?: boolean;
  r?: number;
}

export function Node({ id, cx, cy, on, label, value, highlighted = true, r = 5 }: NodeProps) {
  const { show, hide } = useSvgTooltip();
  const active = on === 1;
  const tooltipValue = value ?? on;

  const showTooltip = (x: number, y: number) => {
    if (!label) return;
    show({ label, value: tooltipValue, x, y });
  };

  return (
    <g
      className="signal-node-group"
      data-signal-id={id}
      tabIndex={0}
      role="img"
      aria-label={label ? `${label}: ${tooltipValue}` : 'node'}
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
        <circle
          cx={cx}
          cy={cy}
          r={r + (highlighted ? 6 : 4)}
          className={`signal-node-glow ${highlighted ? 'signal-glow-strong' : 'signal-glow-soft'} ${active ? 'signal-pulse' : ''}`}
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        className={`signal-node ${active ? 'signal-on' : 'signal-off'} ${highlighted ? 'signal-highlight' : 'signal-quiet'}`}
      />
    </g>
  );
}
