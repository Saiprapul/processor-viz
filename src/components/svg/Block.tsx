interface BlockProps {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  active?: boolean;
  highlighted?: boolean;
  subtitle?: string;
}

export function Block({ id, x, y, w, h, title, subtitle, active = false, highlighted = true }: BlockProps) {
  return (
    <g className="signal-block" data-signal-id={id}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        className={`signal-block-rect ${active ? 'signal-on' : 'signal-off'} ${highlighted ? 'signal-highlight' : 'signal-quiet'}`}
      />
      <text x={x + w / 2} y={y + h / 2 - 2} textAnchor="middle" className="signal-block-title">
        {title}
      </text>
      {subtitle && (
        <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" className="signal-block-subtitle">
          {subtitle}
        </text>
      )}
    </g>
  );
}
