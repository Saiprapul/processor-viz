import type { Bit } from './types';

export interface AdditionStep {
  column: number;        // which bit position (0 = LSB)
  aBit: Bit;
  bBit: Bit;
  carryIn: Bit;
  sumBit: Bit;
  carryOut: Bit;
  explanation: string;
}

export interface AdditionProcess {
  a: number;
  b: number;
  aBits: Bit[];     // LSB first, length = bitWidth
  bBits: Bit[];
  steps: AdditionStep[];
  resultBits: Bit[];
  finalCarry: Bit;
  result: number;
  overflow: boolean;
  bitWidth: number;
}

export function computeAddition(a: number, b: number, bitWidth: 4 | 8 = 4): AdditionProcess {
  const max = (1 << bitWidth) - 1;
  a = Math.max(0, Math.min(a, max));
  b = Math.max(0, Math.min(b, max));

  const aBits: Bit[] = [];
  const bBits: Bit[] = [];
  for (let i = 0; i < bitWidth; i++) {
    aBits.push(((a >> i) & 1) as Bit);
    bBits.push(((b >> i) & 1) as Bit);
  }

  const steps: AdditionStep[] = [];
  const resultBits: Bit[] = [];
  let carry: Bit = 0;

  for (let i = 0; i < bitWidth; i++) {
    const ai = aBits[i];
    const bi = bBits[i];
    const sum = ai + bi + carry;
    const sumBit = (sum & 1) as Bit;
    const carryOut = (sum >> 1) as Bit;

    const parts: string[] = [];
    parts.push(`Column ${i} (2^${i} = ${1 << i}): `);
    parts.push(`${ai} + ${bi}`);
    if (carry) parts.push(` + carry 1`);
    parts.push(` = ${sum}`);
    if (sum >= 2) {
      parts.push(` → write ${sumBit}, carry ${carryOut}`);
    } else {
      parts.push(` → write ${sumBit}`);
    }

    steps.push({
      column: i,
      aBit: ai,
      bBit: bi,
      carryIn: carry,
      sumBit,
      carryOut,
      explanation: parts.join(''),
    });

    resultBits.push(sumBit);
    carry = carryOut;
  }

  const result = resultBits.reduce<number>((acc, bit, i) => acc + (bit << i), 0);

  return {
    a,
    b,
    aBits,
    bBits,
    steps,
    resultBits,
    finalCarry: carry,
    result,
    overflow: carry === 1,
    bitWidth,
  };
}

export function toBinaryString(bits: Bit[]): string {
  return [...bits].reverse().map(String).join('');
}
