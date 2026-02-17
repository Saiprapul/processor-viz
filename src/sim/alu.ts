import type { Bit, Bus4, ALUOp, ALUResult } from './types';
import { andBit, orBit, xorBit, notBit } from './gates';
import { rippleAdd4 } from './adders';

function bus4AND(a: Bus4, b: Bus4): Bus4 {
  return [andBit(a[0], b[0]), andBit(a[1], b[1]), andBit(a[2], b[2]), andBit(a[3], b[3])];
}

function bus4OR(a: Bus4, b: Bus4): Bus4 {
  return [orBit(a[0], b[0]), orBit(a[1], b[1]), orBit(a[2], b[2]), orBit(a[3], b[3])];
}

function bus4XOR(a: Bus4, b: Bus4): Bus4 {
  return [xorBit(a[0], b[0]), xorBit(a[1], b[1]), xorBit(a[2], b[2]), xorBit(a[3], b[3])];
}

function bus4NOT(a: Bus4): Bus4 {
  return [notBit(a[0]), notBit(a[1]), notBit(a[2]), notBit(a[3])];
}

function isZero(bus: Bus4): Bit {
  return (bus[0] === 0 && bus[1] === 0 && bus[2] === 0 && bus[3] === 0) ? 1 : 0;
}

export function alu(a: Bus4, b: Bus4, op: ALUOp): ALUResult {
  let out: Bus4;
  let carry: Bit = 0;

  switch (op) {
    case 'ADD': {
      const result = rippleAdd4(a, b);
      out = result.sum;
      carry = result.carry;
      break;
    }
    case 'AND':
      out = bus4AND(a, b);
      break;
    case 'OR':
      out = bus4OR(a, b);
      break;
    case 'XOR':
      out = bus4XOR(a, b);
      break;
    case 'NOT_A':
      out = bus4NOT(a);
      break;
    default:
      out = [0, 0, 0, 0];
  }

  return {
    out,
    z: isZero(out),
    c: carry,
  };
}

export const alu4 = alu;
