import { describe, it, expect } from 'vitest';
import { computeAddition, toBinaryString } from '../src/sim/addition';

describe('computeAddition (4-bit)', () => {
  it('0 + 0 = 0, no overflow', () => {
    const r = computeAddition(0, 0, 4);
    expect(r.result).toBe(0);
    expect(r.overflow).toBe(false);
    expect(r.steps).toHaveLength(4);
  });

  it('3 + 5 = 8', () => {
    const r = computeAddition(3, 5, 4);
    expect(r.result).toBe(8);
    expect(r.overflow).toBe(false);
  });

  it('7 + 7 = 14', () => {
    const r = computeAddition(7, 7, 4);
    expect(r.result).toBe(14);
    expect(r.overflow).toBe(false);
  });

  it('15 + 1 = 0 with overflow', () => {
    const r = computeAddition(15, 1, 4);
    expect(r.result).toBe(0);
    expect(r.overflow).toBe(true);
    expect(r.finalCarry).toBe(1);
  });

  it('15 + 15 = 14 with overflow', () => {
    const r = computeAddition(15, 15, 4);
    expect(r.result).toBe(14);
    expect(r.overflow).toBe(true);
  });

  it('carries propagate correctly for 1+1', () => {
    const r = computeAddition(1, 1, 4);
    expect(r.result).toBe(2);
    expect(r.steps[0].carryOut).toBe(1);
    expect(r.steps[0].sumBit).toBe(0);
    expect(r.steps[1].carryIn).toBe(1);
    expect(r.steps[1].sumBit).toBe(1);
  });

  it('clamps to valid 4-bit range', () => {
    const r = computeAddition(20, 5, 4);
    expect(r.a).toBeLessThanOrEqual(15);
  });
});

describe('computeAddition (8-bit)', () => {
  it('100 + 55 = 155', () => {
    const r = computeAddition(100, 55, 8);
    expect(r.result).toBe(155);
    expect(r.overflow).toBe(false);
    expect(r.steps).toHaveLength(8);
  });

  it('200 + 100 = 44 with overflow', () => {
    const r = computeAddition(200, 100, 8);
    expect(r.result).toBe(44);
    expect(r.overflow).toBe(true);
  });

  it('255 + 1 = 0 with overflow', () => {
    const r = computeAddition(255, 1, 8);
    expect(r.result).toBe(0);
    expect(r.overflow).toBe(true);
  });

  it('0 + 0 = 0', () => {
    const r = computeAddition(0, 0, 8);
    expect(r.result).toBe(0);
    expect(r.overflow).toBe(false);
  });
});

describe('toBinaryString', () => {
  it('formats LSB-first bits into MSB-first string', () => {
    expect(toBinaryString([1, 0, 1, 0])).toBe('0101');
  });

  it('all zeros', () => {
    expect(toBinaryString([0, 0, 0, 0])).toBe('0000');
  });

  it('all ones', () => {
    expect(toBinaryString([1, 1, 1, 1])).toBe('1111');
  });
});
