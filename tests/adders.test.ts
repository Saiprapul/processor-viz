import { describe, it, expect } from 'vitest';
import { halfAdder, fullAdder, rippleAdd4 } from '../src/sim/adders';
import { bus4FromNumber, numberFromBus4 } from '../src/sim/helpers';
import type { Bit } from '../src/sim/types';

describe('halfAdder', () => {
  it.each([
    [0, 0, 0, 0],
    [0, 1, 1, 0],
    [1, 0, 1, 0],
    [1, 1, 0, 1],
  ] as [Bit, Bit, Bit, Bit][])('HA(%i, %i) => sum=%i carry=%i', (a, b, sum, carry) => {
    const result = halfAdder(a, b);
    expect(result.sum).toBe(sum);
    expect(result.carry).toBe(carry);
  });
});

describe('fullAdder', () => {
  it.each([
    [0, 0, 0, 0, 0],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 1, 0],
    [0, 1, 1, 0, 1],
    [1, 0, 0, 1, 0],
    [1, 0, 1, 0, 1],
    [1, 1, 0, 0, 1],
    [1, 1, 1, 1, 1],
  ] as [Bit, Bit, Bit, Bit, Bit][])('FA(%i, %i, %i) => sum=%i cout=%i', (a, b, cin, sum, cout) => {
    const result = fullAdder(a, b, cin);
    expect(result.sum).toBe(sum);
    expect(result.cout).toBe(cout);
  });
});

describe('rippleAdd4', () => {
  it('0 + 0 = 0, no carry', () => {
    const result = rippleAdd4(bus4FromNumber(0), bus4FromNumber(0));
    expect(numberFromBus4(result.sum)).toBe(0);
    expect(result.carry).toBe(0);
    expect(result.carries).toEqual([0, 0, 0, 0, 0]);
  });

  it('1 + 1 = 2, no carry', () => {
    const result = rippleAdd4(bus4FromNumber(1), bus4FromNumber(1));
    expect(numberFromBus4(result.sum)).toBe(2);
    expect(result.carry).toBe(0);
  });

  it('7 + 3 = 10, no carry', () => {
    const result = rippleAdd4(bus4FromNumber(7), bus4FromNumber(3));
    expect(numberFromBus4(result.sum)).toBe(10);
    expect(result.carry).toBe(0);
  });

  it('15 + 1 = 0 with carry (overflow)', () => {
    const result = rippleAdd4(bus4FromNumber(15), bus4FromNumber(1));
    expect(numberFromBus4(result.sum)).toBe(0);
    expect(result.carry).toBe(1);
  });

  it('15 + 15 = 14 with carry', () => {
    const result = rippleAdd4(bus4FromNumber(15), bus4FromNumber(15));
    expect(numberFromBus4(result.sum)).toBe(14);
    expect(result.carry).toBe(1);
  });

  it('8 + 8 = 0 with carry', () => {
    const result = rippleAdd4(bus4FromNumber(8), bus4FromNumber(8));
    expect(numberFromBus4(result.sum)).toBe(0);
    expect(result.carry).toBe(1);
  });

  it('5 + 10 = 15, no carry', () => {
    const result = rippleAdd4(bus4FromNumber(5), bus4FromNumber(10));
    expect(numberFromBus4(result.sum)).toBe(15);
    expect(result.carry).toBe(0);
  });

  it('carries array includes carry0..carry4', () => {
    const result = rippleAdd4(bus4FromNumber(3), bus4FromNumber(5));
    expect(result.carries).toHaveLength(5);
    expect(result.carries[0]).toBe(0);
    expect(result.carries[4]).toBe(result.carry);
  });

  it('respects carry-in', () => {
    const result = rippleAdd4(bus4FromNumber(0), bus4FromNumber(0), 1);
    expect(numberFromBus4(result.sum)).toBe(1);
    expect(result.carry).toBe(0);
    expect(result.carries[0]).toBe(1);
  });
});
