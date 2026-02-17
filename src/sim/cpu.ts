import type { Bus4, Bit, ALUOp } from './types';
import { alu4 } from './alu';
import { bus4FromNumber, numberFromBus4, busToBinaryString } from './helpers';

// ─── Types ───

export type RegIndex = 0 | 1 | 2 | 3;
export type Instruction = number; // 0-255 (8-bit)

export type CpuPhase = 'fetch' | 'decode' | 'execute' | 'writeback';

export type OpCode =
  | 'HALT' | 'NOP'
  | 'ADD' | 'AND' | 'OR' | 'XOR' | 'NOT' | 'MOV'
  | 'LDI'
  | 'JMP' | 'JZ' | 'JNZ';

export type InstructionType = 'control' | 'alu' | 'move' | 'load' | 'jump';

export interface DecodedInstruction {
  raw: number;
  opcode: number;       // upper nibble (0-15)
  operand: number;      // lower nibble (0-15)
  mnemonic: OpCode;
  type: InstructionType;
  rd?: RegIndex;
  rs?: RegIndex;
  imm?: number;
  addr?: number;
  description: string;
}

export interface CpuFlags {
  z: Bit;
  c: Bit;
}

export interface CpuState {
  pc: number;
  registers: [number, number, number, number]; // 4-bit values (0-15)
  flags: CpuFlags;
  memory: Instruction[];
  halted: boolean;
  cycleCount: number;
}

export interface CpuMicroStep {
  phase: CpuPhase;
  description: string;
  stateBefore: CpuState;
  stateAfter: CpuState;
  activeElements: string[];
  decoded?: DecodedInstruction;
}

export interface InstructionCycle {
  instruction: DecodedInstruction;
  steps: [CpuMicroStep, CpuMicroStep, CpuMicroStep, CpuMicroStep];
}

// ─── Constants ───

const OPCODE_MAP: Record<number, OpCode> = {
  0x0: 'HALT',
  0x1: 'NOP',
  0x2: 'ADD',
  0x3: 'AND',
  0x4: 'OR',
  0x5: 'XOR',
  0x6: 'NOT',
  0x7: 'MOV',
  0x8: 'LDI',
  0x9: 'LDI',
  0xA: 'LDI',
  0xB: 'LDI',
  0xC: 'JMP',
  0xD: 'JZ',
  0xE: 'JNZ',
};

const ALU_OP_MAP: Record<string, ALUOp> = {
  ADD: 'ADD',
  AND: 'AND',
  OR: 'OR',
  XOR: 'XOR',
  NOT: 'NOT_A',
};

// ─── Helpers ───

function cloneState(state: CpuState): CpuState {
  return {
    pc: state.pc,
    registers: [...state.registers] as [number, number, number, number],
    flags: { ...state.flags },
    memory: [...state.memory],
    halted: state.halted,
    cycleCount: state.cycleCount,
  };
}

function regName(idx: number): string {
  return `R${idx}`;
}

// ─── Decode ───

export function decodeInstruction(raw: number): DecodedInstruction {
  const opcode = (raw >> 4) & 0xF;
  const operand = raw & 0xF;
  const mnemonic = OPCODE_MAP[opcode] ?? 'NOP';

  const base: Pick<DecodedInstruction, 'raw' | 'opcode' | 'operand' | 'mnemonic'> = {
    raw,
    opcode,
    operand,
    mnemonic,
  };

  switch (mnemonic) {
    case 'HALT':
      return { ...base, type: 'control', description: 'Halt execution' };
    case 'NOP':
      return { ...base, type: 'control', description: 'No operation' };
    case 'ADD':
    case 'AND':
    case 'OR':
    case 'XOR': {
      const rd = ((operand >> 2) & 0x3) as RegIndex;
      const rs = (operand & 0x3) as RegIndex;
      return {
        ...base,
        type: 'alu',
        rd,
        rs,
        description: `${mnemonic} ${regName(rd)}, ${regName(rs)}`,
      };
    }
    case 'NOT': {
      const rd = ((operand >> 2) & 0x3) as RegIndex;
      return {
        ...base,
        type: 'alu',
        rd,
        description: `NOT ${regName(rd)}`,
      };
    }
    case 'MOV': {
      const rd = ((operand >> 2) & 0x3) as RegIndex;
      const rs = (operand & 0x3) as RegIndex;
      return {
        ...base,
        type: 'move',
        rd,
        rs,
        description: `MOV ${regName(rd)}, ${regName(rs)}`,
      };
    }
    case 'LDI': {
      const rd = (opcode - 0x8) as RegIndex;
      return {
        ...base,
        type: 'load',
        rd,
        imm: operand,
        description: `LDI ${regName(rd)}, ${operand}`,
      };
    }
    case 'JMP':
      return { ...base, type: 'jump', addr: operand, description: `JMP ${operand}` };
    case 'JZ':
      return { ...base, type: 'jump', addr: operand, description: `JZ ${operand}` };
    case 'JNZ':
      return { ...base, type: 'jump', addr: operand, description: `JNZ ${operand}` };
    default:
      return { ...base, type: 'control', description: 'Unknown instruction' };
  }
}

// ─── State Creation ───

export function createCpuState(program: Instruction[]): CpuState {
  const memory = new Array<Instruction>(16).fill(0x00);
  for (let i = 0; i < Math.min(program.length, 16); i++) {
    memory[i] = program[i];
  }
  return {
    pc: 0,
    registers: [0, 0, 0, 0],
    flags: { z: 1, c: 0 },
    memory,
    halted: false,
    cycleCount: 0,
  };
}

// ─── Execute One Instruction Cycle ───

export function executeInstructionCycle(state: CpuState): InstructionCycle {
  const before = cloneState(state);

  // ── FETCH ──
  const fetchBefore = cloneState(before);
  const raw = before.memory[before.pc & 0xF];
  const fetchAfter = cloneState(before);
  const fetchStep: CpuMicroStep = {
    phase: 'fetch',
    description: `Fetch instruction at address ${before.pc}: 0x${raw.toString(16).toUpperCase().padStart(2, '0')} (${raw.toString(2).padStart(8, '0')})`,
    stateBefore: fetchBefore,
    stateAfter: fetchAfter,
    activeElements: ['memory', `mem_${before.pc}`, 'pc', 'ir'],
  };

  // ── DECODE ──
  const decoded = decodeInstruction(raw);
  const decodeBefore = cloneState(fetchAfter);
  const decodeAfter = cloneState(fetchAfter);
  const decodeElements = ['ir', 'decoder'];
  if (decoded.rd !== undefined) decodeElements.push(`reg_${decoded.rd}`);
  if (decoded.rs !== undefined) decodeElements.push(`reg_${decoded.rs}`);
  const decodeStep: CpuMicroStep = {
    phase: 'decode',
    description: `Decode: ${decoded.description}`,
    stateBefore: decodeBefore,
    stateAfter: decodeAfter,
    activeElements: decodeElements,
    decoded,
  };

  // ── EXECUTE ──
  const execBefore = cloneState(decodeAfter);
  const execState = cloneState(decodeAfter);
  let execDescription = '';
  const execElements: string[] = [];

  switch (decoded.mnemonic) {
    case 'HALT': {
      execDescription = 'Halt signal raised — stopping CPU';
      break;
    }
    case 'NOP': {
      execDescription = 'No operation — nothing to execute';
      break;
    }
    case 'ADD':
    case 'AND':
    case 'OR':
    case 'XOR': {
      const aluOp = ALU_OP_MAP[decoded.mnemonic];
      const a = bus4FromNumber(execState.registers[decoded.rd!]);
      const b = bus4FromNumber(execState.registers[decoded.rs!]);
      const result = alu4(a, b, aluOp);
      const outVal = numberFromBus4(result.out);
      execState.registers[decoded.rd!] = outVal;
      execState.flags.z = result.z;
      execState.flags.c = result.c;
      execDescription = `ALU: ${regName(decoded.rd!)}(${execBefore.registers[decoded.rd!]}) ${decoded.mnemonic} ${regName(decoded.rs!)}(${execBefore.registers[decoded.rs!]}) = ${outVal}`;
      execElements.push('alu', `reg_${decoded.rd}`, `reg_${decoded.rs}`);
      break;
    }
    case 'NOT': {
      const a = bus4FromNumber(execState.registers[decoded.rd!]);
      const b: Bus4 = [0, 0, 0, 0];
      const result = alu4(a, b, 'NOT_A');
      const outVal = numberFromBus4(result.out);
      execState.registers[decoded.rd!] = outVal;
      execState.flags.z = result.z;
      execState.flags.c = result.c;
      execDescription = `ALU: NOT ${regName(decoded.rd!)}(${busToBinaryString(a)}) = ${outVal} (${busToBinaryString(result.out)})`;
      execElements.push('alu', `reg_${decoded.rd}`);
      break;
    }
    case 'MOV': {
      execState.registers[decoded.rd!] = execState.registers[decoded.rs!];
      execDescription = `Move: ${regName(decoded.rd!)} = ${regName(decoded.rs!)} (${execState.registers[decoded.rs!]})`;
      execElements.push(`reg_${decoded.rd}`, `reg_${decoded.rs}`);
      break;
    }
    case 'LDI': {
      execState.registers[decoded.rd!] = decoded.imm!;
      execDescription = `Load immediate: ${regName(decoded.rd!)} = ${decoded.imm}`;
      execElements.push(`reg_${decoded.rd}`);
      break;
    }
    case 'JMP': {
      execDescription = `Jump: PC = ${decoded.addr}`;
      execElements.push('pc');
      break;
    }
    case 'JZ': {
      const taken = execState.flags.z === 1;
      execDescription = taken
        ? `Jump if zero (Z=${execState.flags.z}): taken — PC = ${decoded.addr}`
        : `Jump if zero (Z=${execState.flags.z}): not taken — continue`;
      execElements.push('pc', 'flags');
      break;
    }
    case 'JNZ': {
      const taken = execState.flags.z === 0;
      execDescription = taken
        ? `Jump if not zero (Z=${execState.flags.z}): taken — PC = ${decoded.addr}`
        : `Jump if not zero (Z=${execState.flags.z}): not taken — continue`;
      execElements.push('pc', 'flags');
      break;
    }
  }

  const execStep: CpuMicroStep = {
    phase: 'execute',
    description: execDescription,
    stateBefore: execBefore,
    stateAfter: cloneState(execState),
    activeElements: execElements,
    decoded,
  };

  // ── WRITEBACK ──
  const wbBefore = cloneState(execState);
  const wbState = cloneState(execState);

  if (decoded.mnemonic === 'HALT') {
    wbState.halted = true;
  }

  // Update PC
  if (decoded.mnemonic === 'JMP') {
    wbState.pc = decoded.addr!;
  } else if (decoded.mnemonic === 'JZ' && wbState.flags.z === 1) {
    wbState.pc = decoded.addr!;
  } else if (decoded.mnemonic === 'JNZ' && wbState.flags.z === 0) {
    wbState.pc = decoded.addr!;
  } else {
    wbState.pc = (wbState.pc + 1) & 0xF;
  }
  wbState.cycleCount = wbState.cycleCount + 1;

  const wbElements: string[] = ['pc'];
  if (decoded.rd !== undefined) wbElements.push(`reg_${decoded.rd}`);

  const wbDescription = wbState.halted
    ? 'CPU halted'
    : `Writeback complete — PC now ${wbState.pc}`;

  const wbStep: CpuMicroStep = {
    phase: 'writeback',
    description: wbDescription,
    stateBefore: wbBefore,
    stateAfter: cloneState(wbState),
    activeElements: wbElements,
    decoded,
  };

  // Mutate the original state
  Object.assign(state, wbState);

  return {
    instruction: decoded,
    steps: [fetchStep, decodeStep, execStep, wbStep],
  };
}

// ─── Run Full Program ───

export function runProgram(program: Instruction[], maxCycles = 100): InstructionCycle[] {
  const state = createCpuState(program);
  const cycles: InstructionCycle[] = [];

  while (!state.halted && state.cycleCount < maxCycles) {
    const cycle = executeInstructionCycle(state);
    cycles.push(cycle);
  }

  return cycles;
}

// ─── Formatting ───

export function instructionToHex(raw: number): string {
  return '0x' + raw.toString(16).toUpperCase().padStart(2, '0');
}

export function instructionToBinary(raw: number): string {
  return raw.toString(2).padStart(8, '0');
}

// ─── Example Programs ───

export interface ExampleProgram {
  name: string;
  description: string;
  program: Instruction[];
}

export const EXAMPLE_PROGRAMS: ExampleProgram[] = [
  {
    name: 'Add Two Numbers',
    description: 'Loads 3 and 5 into registers, adds them to get 8',
    program: [
      0x83, // LDI R0, 3
      0x95, // LDI R1, 5
      0x21, // ADD R0, R1
      0x00, // HALT
    ],
  },
  {
    name: 'Count Down',
    description: 'Counts R0 down from 5 to 0 using a loop (adds 15 which is -1 mod 16)',
    program: [
      0x85, // LDI R0, 5
      0xAF, // LDI R2, 15
      0x22, // ADD R0, R2
      0xE2, // JNZ 2
      0x00, // HALT
    ],
  },
  {
    name: 'Bitwise Ops',
    description: 'Demonstrates AND, OR, XOR on binary patterns 1100 and 1010',
    program: [
      0x8C, // LDI R0, 12  (1100)
      0x9A, // LDI R1, 10  (1010)
      0x78, // MOV R2, R0
      0x39, // AND R2, R1
      0x7C, // MOV R3, R0
      0x4D, // OR  R3, R1
      0x51, // XOR R0, R1
      0x00, // HALT
    ],
  },
];
