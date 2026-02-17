import { describe, it, expect } from 'vitest';
import { bus4FromNumber, numberFromBus4, busToBinaryString } from '../src/sim/helpers';

describe('bus4FromNumber', () => {
  it('converts 0', () => {
    expect(bus4FromNumber(0)).toEqual([0, 0, 0, 0]);
  });

  it('converts 5 (0101)', () => {
    expect(bus4FromNumber(5)).toEqual([1, 0, 1, 0]);
  });

  it('converts 15 (1111)', () => {
    expect(bus4FromNumber(15)).toEqual([1, 1, 1, 1]);
  });

  it('clamps values > 15', () => {
    expect(bus4FromNumber(17)).toEqual(bus4FromNumber(1));
  });
});

describe('busToBinaryString', () => {
  it('formats 0 as 0000', () => {
    expect(busToBinaryString([0, 0, 0, 0])).toBe('0000');
  });

  it('formats 5 as 0101', () => {
    expect(busToBinaryString(bus4FromNumber(5))).toBe('0101');
  });

  it('formats 15 as 1111', () => {
    expect(busToBinaryString([1, 1, 1, 1])).toBe('1111');
  });
});
