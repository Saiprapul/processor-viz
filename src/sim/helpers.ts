import type { Bit, Bus4 } from './types';

export function bus4FromNumber(n: number): Bus4 {
  const clamped = n & 0xf;
  return [
    ((clamped >> 0) & 1) as Bit,
    ((clamped >> 1) & 1) as Bit,
    ((clamped >> 2) & 1) as Bit,
    ((clamped >> 3) & 1) as Bit,
  ];
}

export function numberFromBus4(bus: Bus4): number {
  return (bus[0] << 0) | (bus[1] << 1) | (bus[2] << 2) | (bus[3] << 3);
}

export function busToBinaryString(bus: Bus4): string {
  return `${bus[3]}${bus[2]}${bus[1]}${bus[0]}`;
}
