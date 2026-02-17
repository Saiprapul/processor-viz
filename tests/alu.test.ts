import { describe, it, expect } from 'vitest';
import { alu4 } from '../src/sim/alu';
import { bus4FromNumber, numberFromBus4 } from '../src/sim/helpers';
import type { Bus4 } from '../src/sim/types';

describe('ALU - ADD', () => {
  it('3 + 5 = 8', () => {
    const r = alu4(bus4FromNumber(3), bus4FromNumber(5), 'ADD');
    expect(numberFromBus4(r.out)).toBe(8);
    expect(r.c).toBe(0);
    expect(r.z).toBe(0);
  });

  it('0 + 0 = 0 with zero flag', () => {
    const r = alu4(bus4FromNumber(0), bus4FromNumber(0), 'ADD');
    expect(numberFromBus4(r.out)).toBe(0);
    expect(r.z).toBe(1);
    expect(r.c).toBe(0);
  });

  it('15 + 1 overflows with carry', () => {
    const r = alu4(bus4FromNumber(15), bus4FromNumber(1), 'ADD');
    expect(numberFromBus4(r.out)).toBe(0);
    expect(r.c).toBe(1);
    expect(r.z).toBe(1);
  });
});

describe('ALU - AND', () => {
  it('0b1100 AND 0b1010 = 0b1000', () => {
    const r = alu4(bus4FromNumber(0b1100), bus4FromNumber(0b1010), 'AND');
    expect(numberFromBus4(r.out)).toBe(0b1000);
    expect(r.c).toBe(0);
  });

  it('0b1111 AND 0b0000 = 0 with zero flag', () => {
    const r = alu4(bus4FromNumber(15), bus4FromNumber(0), 'AND');
    expect(numberFromBus4(r.out)).toBe(0);
    expect(r.z).toBe(1);
  });
});

describe('ALU - OR', () => {
  it('0b1100 OR 0b1010 = 0b1110', () => {
    const r = alu4(bus4FromNumber(0b1100), bus4FromNumber(0b1010), 'OR');
    expect(numberFromBus4(r.out)).toBe(0b1110);
  });

  it('0 OR 0 = 0 with zero flag', () => {
    const r = alu4(bus4FromNumber(0), bus4FromNumber(0), 'OR');
    expect(r.z).toBe(1);
  });
});

describe('ALU - XOR', () => {
  it('0b1100 XOR 0b1010 = 0b0110', () => {
    const r = alu4(bus4FromNumber(0b1100), bus4FromNumber(0b1010), 'XOR');
    expect(numberFromBus4(r.out)).toBe(0b0110);
  });

  it('same inputs XOR = 0 with zero flag', () => {
    const r = alu4(bus4FromNumber(5), bus4FromNumber(5), 'XOR');
    expect(numberFromBus4(r.out)).toBe(0);
    expect(r.z).toBe(1);
  });
});

describe('ALU - NOT_A', () => {
  it('NOT(0b0000) = 0b1111', () => {
    const r = alu4(bus4FromNumber(0), bus4FromNumber(0), 'NOT_A');
    expect(numberFromBus4(r.out)).toBe(15);
    expect(r.z).toBe(0);
  });

  it('NOT(0b1111) = 0b0000', () => {
    const r = alu4(bus4FromNumber(15), bus4FromNumber(0), 'NOT_A');
    expect(numberFromBus4(r.out)).toBe(0);
    expect(r.z).toBe(1);
  });

  it('NOT(0b1010) = 0b0101', () => {
    const r = alu4(bus4FromNumber(0b1010), bus4FromNumber(0), 'NOT_A');
    expect(numberFromBus4(r.out)).toBe(0b0101);
  });

  it('ignores B input', () => {
    const r1 = alu4(bus4FromNumber(6), bus4FromNumber(0), 'NOT_A');
    const r2 = alu4(bus4FromNumber(6), bus4FromNumber(15), 'NOT_A');
    expect(numberFromBus4(r1.out)).toBe(numberFromBus4(r2.out));
  });
});

describe('ALU - helpers', () => {
  it('bus4FromNumber and numberFromBus4 are inverses', () => {
    for (let i = 0; i < 16; i++) {
      expect(numberFromBus4(bus4FromNumber(i))).toBe(i);
    }
  });
});
