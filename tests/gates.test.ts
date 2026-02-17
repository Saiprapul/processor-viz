import { describe, it, expect } from 'vitest';
import { andBit, orBit, xorBit, notBit, evaluateGate } from '../src/sim/gates';
import type { Bit } from '../src/sim/types';

describe('andBit', () => {
  it.each([
    [0, 0, 0],
    [0, 1, 0],
    [1, 0, 0],
    [1, 1, 1],
  ] as [Bit, Bit, Bit][])('AND(%i, %i) = %i', (a, b, expected) => {
    expect(andBit(a, b)).toBe(expected);
  });
});

describe('orBit', () => {
  it.each([
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
  ] as [Bit, Bit, Bit][])('OR(%i, %i) = %i', (a, b, expected) => {
    expect(orBit(a, b)).toBe(expected);
  });
});

describe('xorBit', () => {
  it.each([
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 0],
  ] as [Bit, Bit, Bit][])('XOR(%i, %i) = %i', (a, b, expected) => {
    expect(xorBit(a, b)).toBe(expected);
  });
});

describe('notBit', () => {
  it('NOT(0) = 1', () => expect(notBit(0)).toBe(1));
  it('NOT(1) = 0', () => expect(notBit(1)).toBe(0));
});

describe('evaluateGate', () => {
  it('dispatches AND correctly', () => {
    expect(evaluateGate('AND', 1, 1)).toBe(1);
    expect(evaluateGate('AND', 1, 0)).toBe(0);
  });

  it('dispatches OR correctly', () => {
    expect(evaluateGate('OR', 0, 1)).toBe(1);
    expect(evaluateGate('OR', 0, 0)).toBe(0);
  });

  it('dispatches XOR correctly', () => {
    expect(evaluateGate('XOR', 1, 1)).toBe(0);
    expect(evaluateGate('XOR', 0, 1)).toBe(1);
  });

  it('dispatches NOT correctly', () => {
    expect(evaluateGate('NOT', 0)).toBe(1);
    expect(evaluateGate('NOT', 1)).toBe(0);
  });
});
