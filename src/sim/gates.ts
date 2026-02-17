import type { Bit } from './types';

export function andBit(a: Bit, b: Bit): Bit {
  return (a & b) as Bit;
}

export function orBit(a: Bit, b: Bit): Bit {
  return (a | b) as Bit;
}

export function xorBit(a: Bit, b: Bit): Bit {
  return (a ^ b) as Bit;
}

export function notBit(a: Bit): Bit {
  return (a === 0 ? 1 : 0) as Bit;
}

export function evaluateGate(type: 'AND' | 'OR' | 'XOR', a: Bit, b: Bit): Bit;
export function evaluateGate(type: 'NOT', a: Bit): Bit;
export function evaluateGate(type: string, a: Bit, b?: Bit): Bit {
  switch (type) {
    case 'AND': return andBit(a, b!);
    case 'OR':  return orBit(a, b!);
    case 'XOR': return xorBit(a, b!);
    case 'NOT': return notBit(a);
    default:    return 0;
  }
}

// Backwards-compatible aliases (used in some UI helpers/tests)
export const gateAND = andBit;
export const gateOR = orBit;
export const gateXOR = xorBit;
export const gateNOT = notBit;
