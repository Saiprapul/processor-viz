import type { Bit } from '../sim/types';

interface BitToggleProps {
  value: Bit;
  onChange: (v: Bit) => void;
  label?: string;
  size?: 'sm' | 'lg';
}

export function BitToggle({ value, onChange, label, size = 'lg' }: BitToggleProps) {
  const isLg = size === 'lg';

  return (
    <button
      className={`bit-toggle ${value === 1 ? 'bit-toggle-on' : ''} ${isLg ? 'bit-toggle-lg' : 'bit-toggle-sm'}`}
      onClick={() => onChange(value === 0 ? 1 : 0)}
      aria-label={label ? `${label}: ${value}` : `Toggle bit: ${value}`}
    >
      {label && <span className="bit-toggle-label">{label}</span>}
      <span className="bit-toggle-value">{value}</span>
    </button>
  );
}
