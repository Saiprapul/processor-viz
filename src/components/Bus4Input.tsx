import type { Bit, Bus4 } from '../sim/types';
import { bus4FromNumber, numberFromBus4, busToBinaryString } from '../sim/helpers';
import { BitToggle } from './BitToggle';

interface Bus4InputProps {
  value: Bus4;
  onChange: (v: Bus4) => void;
  label: string;
}

export function Bus4Input({ value, onChange, label }: Bus4InputProps) {
  const decimal = numberFromBus4(value);
  const binary = busToBinaryString(value);

  const toggleBit = (index: number) => {
    const next = [...value] as unknown as Bus4;
    next[index] = (next[index] === 0 ? 1 : 0) as Bit;
    onChange(next);
  };

  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = parseInt(e.target.value, 10);
    if (!isNaN(n) && n >= 0 && n <= 15) {
      onChange(bus4FromNumber(n));
    }
  };

  return (
    <div className="bus4-input">
      <div className="bus4-header">
        <span className="bus4-label">{label}</span>
        <span className="bus4-binary">{binary}</span>
        <span className="bus4-equals">=</span>
        <input
          type="number"
          className="bus4-numeric"
          value={decimal}
          min={0}
          max={15}
          onChange={handleNumericChange}
        />
      </div>
      <div className="bus4-bits">
        {[3, 2, 1, 0].map((i) => (
          <BitToggle
            key={i}
            value={value[i]}
            onChange={() => toggleBit(i)}
            label={`${i}`}
            size="sm"
          />
        ))}
      </div>
    </div>
  );
}
