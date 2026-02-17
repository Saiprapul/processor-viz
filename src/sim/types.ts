export type Bit = 0 | 1;
export type Bus4 = [Bit, Bit, Bit, Bit]; // LSB first: index 0 = bit 0

export type GateType = 'AND' | 'OR' | 'XOR' | 'NOT';

export type ALUOp = 'ADD' | 'AND' | 'OR' | 'XOR' | 'NOT_A';

export interface HalfAdderResult {
  sum: Bit;
  carry: Bit;
}

export interface FullAdderResult {
  sum: Bit;
  cout: Bit;
}

export interface RippleCarryResult {
  sum: Bus4;
  cout: Bit;
  stages: FullAdderResult[];
}

export interface RippleAdd4Result {
  sum: Bus4;
  carry: Bit;
  carries: [Bit, Bit, Bit, Bit, Bit];
}

export interface ALUResult {
  out: Bus4;
  z: Bit;
  c: Bit;
}
