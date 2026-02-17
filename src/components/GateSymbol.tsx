import type { GateType } from '../sim/types';

interface GateSymbolProps {
  type: GateType;
  x: number;
  y: number;
  active?: boolean;
  scale?: number;
}

export function GateSymbol({ type, x, y, active = false, scale = 1 }: GateSymbolProps) {
  const fill = active ? 'var(--accent-bg)' : '#fdfcf9';
  const stroke = active ? 'var(--accent-strong)' : 'var(--border)';

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {active && (
        <rect x={-32} y={-24} width={64} height={48} rx={8} fill="#3b82f6" opacity={0.1} />
      )}
      {type === 'AND' && <ANDShape fill={fill} stroke={stroke} />}
      {type === 'OR' && <ORShape fill={fill} stroke={stroke} />}
      {type === 'XOR' && <XORShape fill={fill} stroke={stroke} />}
      {type === 'NOT' && <NOTShape fill={fill} stroke={stroke} />}
      <text
        y={32}
        textAnchor="middle"
        fill="var(--text-secondary)"
        fontSize={10}
        fontFamily="var(--font)"
        fontWeight={500}
      >
        {type}
      </text>
    </g>
  );
}

function ANDShape({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <path
      d="M-24,-18 L0,-18 A18,18 0 0,1 0,18 L-24,18 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth={1.5}
    />
  );
}

function ORShape({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <path
      d="M-24,-18 Q-12,0 -24,18 Q6,18 24,0 Q6,-18 -24,-18 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth={1.5}
    />
  );
}

function XORShape({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <g>
      <path
        d="M-24,-18 Q-12,0 -24,18 Q6,18 24,0 Q6,-18 -24,-18 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.5}
      />
      <path
        d="M-30,-18 Q-18,0 -30,18"
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
      />
    </g>
  );
}

function NOTShape({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <g>
      <path
        d="M-20,-18 L20,0 L-20,18 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.5}
      />
      <circle cx={23} cy={0} r={3} fill={fill} stroke={stroke} strokeWidth={1.5} />
    </g>
  );
}
