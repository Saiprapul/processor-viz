import type { Bit, Bus4, HalfAdderResult, FullAdderResult, RippleAdd4Result, RippleCarryResult } from './types';
import { xorBit, andBit, orBit } from './gates';

export function halfAdder(a: Bit, b: Bit): HalfAdderResult {
  return {
    sum: xorBit(a, b),
    carry: andBit(a, b),
  };
}

export function fullAdder(a: Bit, b: Bit, cin: Bit): FullAdderResult {
  const first = halfAdder(a, b);
  const second = halfAdder(first.sum, cin);
  return {
    sum: second.sum,
    cout: orBit(first.carry, second.carry),
  };
}

export function rippleAdd4(a: Bus4, b: Bus4, cin: Bit = 0): RippleAdd4Result {
  const carries: Bit[] = [cin];
  const sum: Bit[] = [];
  let carry: Bit = cin;

  for (let i = 0; i < 4; i++) {
    const result = fullAdder(a[i], b[i], carry);
    sum.push(result.sum);
    carry = result.cout;
    carries.push(carry);
  }

  return {
    sum: sum as Bus4,
    carry,
    carries: carries as [Bit, Bit, Bit, Bit, Bit],
  };
}

// Backwards-compatible API for existing UI
export function rippleCarryAdder4(a: Bus4, b: Bus4, cin: Bit = 0): RippleCarryResult {
  const stages: FullAdderResult[] = [];
  const sum: Bit[] = [];
  let carry: Bit = cin;

  for (let i = 0; i < 4; i++) {
    const result = fullAdder(a[i], b[i], carry);
    stages.push(result);
    sum.push(result.sum);
    carry = result.cout;
  }

  return {
    sum: sum as unknown as Bus4,
    cout: carry,
    stages,
  };
}
