import { describe, it, expect } from 'vitest';
import {
  decodeInstruction,
  createCpuState,
  executeInstructionCycle,
  runProgram,
  EXAMPLE_PROGRAMS,
} from '../src/sim/cpu';

// ─── decodeInstruction ───

describe('decodeInstruction', () => {
  it('decodes HALT (0x00)', () => {
    const d = decodeInstruction(0x00);
    expect(d.mnemonic).toBe('HALT');
    expect(d.type).toBe('control');
  });

  it('decodes NOP (0x10)', () => {
    const d = decodeInstruction(0x10);
    expect(d.mnemonic).toBe('NOP');
    expect(d.type).toBe('control');
  });

  it('decodes ADD R0, R1 (0x21)', () => {
    const d = decodeInstruction(0x21);
    expect(d.mnemonic).toBe('ADD');
    expect(d.type).toBe('alu');
    expect(d.rd).toBe(0);
    expect(d.rs).toBe(1);
  });

  it('decodes ADD R2, R3 (0x2B)', () => {
    const d = decodeInstruction(0x2B);
    expect(d.mnemonic).toBe('ADD');
    expect(d.rd).toBe(2);
    expect(d.rs).toBe(3);
  });

  it('decodes AND R2, R1 (0x39)', () => {
    const d = decodeInstruction(0x39);
    expect(d.mnemonic).toBe('AND');
    expect(d.rd).toBe(2);
    expect(d.rs).toBe(1);
  });

  it('decodes OR R3, R1 (0x4D)', () => {
    const d = decodeInstruction(0x4D);
    expect(d.mnemonic).toBe('OR');
    expect(d.rd).toBe(3);
    expect(d.rs).toBe(1);
  });

  it('decodes XOR R0, R1 (0x51)', () => {
    const d = decodeInstruction(0x51);
    expect(d.mnemonic).toBe('XOR');
    expect(d.rd).toBe(0);
    expect(d.rs).toBe(1);
  });

  it('decodes NOT R0 (0x60)', () => {
    const d = decodeInstruction(0x60);
    expect(d.mnemonic).toBe('NOT');
    expect(d.rd).toBe(0);
    expect(d.type).toBe('alu');
  });

  it('decodes NOT R2 (0x68)', () => {
    const d = decodeInstruction(0x68);
    expect(d.mnemonic).toBe('NOT');
    expect(d.rd).toBe(2);
  });

  it('decodes MOV R2, R0 (0x78)', () => {
    const d = decodeInstruction(0x78);
    expect(d.mnemonic).toBe('MOV');
    expect(d.rd).toBe(2);
    expect(d.rs).toBe(0);
  });

  it('decodes LDI R0, 3 (0x83)', () => {
    const d = decodeInstruction(0x83);
    expect(d.mnemonic).toBe('LDI');
    expect(d.rd).toBe(0);
    expect(d.imm).toBe(3);
  });

  it('decodes LDI R1, 5 (0x95)', () => {
    const d = decodeInstruction(0x95);
    expect(d.mnemonic).toBe('LDI');
    expect(d.rd).toBe(1);
    expect(d.imm).toBe(5);
  });

  it('decodes LDI R2, 15 (0xAF)', () => {
    const d = decodeInstruction(0xAF);
    expect(d.mnemonic).toBe('LDI');
    expect(d.rd).toBe(2);
    expect(d.imm).toBe(15);
  });

  it('decodes LDI R3, 7 (0xB7)', () => {
    const d = decodeInstruction(0xB7);
    expect(d.mnemonic).toBe('LDI');
    expect(d.rd).toBe(3);
    expect(d.imm).toBe(7);
  });

  it('decodes JMP 5 (0xC5)', () => {
    const d = decodeInstruction(0xC5);
    expect(d.mnemonic).toBe('JMP');
    expect(d.addr).toBe(5);
  });

  it('decodes JZ 3 (0xD3)', () => {
    const d = decodeInstruction(0xD3);
    expect(d.mnemonic).toBe('JZ');
    expect(d.addr).toBe(3);
  });

  it('decodes JNZ 2 (0xE2)', () => {
    const d = decodeInstruction(0xE2);
    expect(d.mnemonic).toBe('JNZ');
    expect(d.addr).toBe(2);
  });
});

// ─── createCpuState ───

describe('createCpuState', () => {
  it('initializes with default values', () => {
    const state = createCpuState([]);
    expect(state.pc).toBe(0);
    expect(state.registers).toEqual([0, 0, 0, 0]);
    expect(state.flags.z).toBe(1);
    expect(state.flags.c).toBe(0);
    expect(state.halted).toBe(false);
    expect(state.cycleCount).toBe(0);
    expect(state.memory.length).toBe(16);
  });

  it('loads program into memory', () => {
    const state = createCpuState([0x83, 0x95, 0x21, 0x00]);
    expect(state.memory[0]).toBe(0x83);
    expect(state.memory[1]).toBe(0x95);
    expect(state.memory[2]).toBe(0x21);
    expect(state.memory[3]).toBe(0x00);
    expect(state.memory[4]).toBe(0x00);
  });

  it('pads memory to 16', () => {
    const state = createCpuState([0xFF]);
    expect(state.memory.length).toBe(16);
    expect(state.memory[0]).toBe(0xFF);
    expect(state.memory[15]).toBe(0x00);
  });
});

// ─── executeInstructionCycle ───

describe('executeInstructionCycle', () => {
  it('executes HALT', () => {
    const state = createCpuState([0x00]);
    const cycle = executeInstructionCycle(state);
    expect(cycle.instruction.mnemonic).toBe('HALT');
    expect(state.halted).toBe(true);
    expect(state.pc).toBe(1);
    expect(cycle.steps.length).toBe(4);
  });

  it('executes NOP', () => {
    const state = createCpuState([0x10, 0x00]);
    executeInstructionCycle(state);
    expect(state.pc).toBe(1);
    expect(state.halted).toBe(false);
  });

  it('executes LDI R0, 7', () => {
    const state = createCpuState([0x87, 0x00]);
    executeInstructionCycle(state);
    expect(state.registers[0]).toBe(7);
    expect(state.pc).toBe(1);
  });

  it('executes ADD R0, R1', () => {
    const state = createCpuState([0x83, 0x95, 0x21, 0x00]);
    executeInstructionCycle(state); // LDI R0, 3
    executeInstructionCycle(state); // LDI R1, 5
    executeInstructionCycle(state); // ADD R0, R1
    expect(state.registers[0]).toBe(8);
    expect(state.flags.z).toBe(0);
    expect(state.flags.c).toBe(0);
  });

  it('ADD with overflow sets carry and zero flags', () => {
    const state = createCpuState([0x8F, 0x91, 0x21, 0x00]);
    executeInstructionCycle(state); // LDI R0, 15
    executeInstructionCycle(state); // LDI R1, 1
    executeInstructionCycle(state); // ADD R0, R1
    expect(state.registers[0]).toBe(0);
    expect(state.flags.z).toBe(1);
    expect(state.flags.c).toBe(1);
  });

  it('executes AND', () => {
    const state = createCpuState([0x8C, 0x9A, 0x31, 0x00]);
    executeInstructionCycle(state); // LDI R0, 12 (1100)
    executeInstructionCycle(state); // LDI R1, 10 (1010)
    executeInstructionCycle(state); // AND R0, R1
    expect(state.registers[0]).toBe(8); // 1000
  });

  it('executes OR', () => {
    const state = createCpuState([0x8C, 0x9A, 0x41, 0x00]);
    executeInstructionCycle(state); // LDI R0, 12 (1100)
    executeInstructionCycle(state); // LDI R1, 10 (1010)
    executeInstructionCycle(state); // OR R0, R1
    expect(state.registers[0]).toBe(14); // 1110
  });

  it('executes XOR', () => {
    const state = createCpuState([0x8C, 0x9A, 0x51, 0x00]);
    executeInstructionCycle(state); // LDI R0, 12 (1100)
    executeInstructionCycle(state); // LDI R1, 10 (1010)
    executeInstructionCycle(state); // XOR R0, R1
    expect(state.registers[0]).toBe(6); // 0110
  });

  it('executes NOT', () => {
    const state = createCpuState([0x8A, 0x60, 0x00]);
    executeInstructionCycle(state); // LDI R0, 10 (1010)
    executeInstructionCycle(state); // NOT R0
    expect(state.registers[0]).toBe(5); // 0101
  });

  it('executes MOV', () => {
    const state = createCpuState([0x87, 0x74, 0x00]);
    executeInstructionCycle(state); // LDI R0, 7
    executeInstructionCycle(state); // MOV R1, R0
    expect(state.registers[1]).toBe(7);
    expect(state.registers[0]).toBe(7);
  });

  it('executes JMP', () => {
    const state = createCpuState([0xC5, 0x00, 0x00, 0x00, 0x00, 0x00]);
    executeInstructionCycle(state); // JMP 5
    expect(state.pc).toBe(5);
  });

  it('executes JZ taken (Z=1)', () => {
    // Initial Z flag is 1 (all registers are 0)
    const state = createCpuState([0xD5, 0x00, 0x00, 0x00, 0x00, 0x00]);
    expect(state.flags.z).toBe(1);
    executeInstructionCycle(state); // JZ 5
    expect(state.pc).toBe(5);
  });

  it('executes JZ not taken (Z=0)', () => {
    const state = createCpuState([0x83, 0xD5, 0x00, 0x00, 0x00, 0x00]);
    executeInstructionCycle(state); // LDI R0, 3 (sets registers, but LDI doesn't set flags via ALU)
    // After LDI, flags unchanged (z=1)... actually let's check
    // LDI doesn't go through ALU, so flags stay at z=1
    // We need to clear the zero flag. Let's use an ALU op.
    // Simpler: set up a state directly
    const state2 = createCpuState([0x85, 0x91, 0x21, 0xD0]);
    executeInstructionCycle(state2); // LDI R0, 5
    executeInstructionCycle(state2); // LDI R1, 1
    executeInstructionCycle(state2); // ADD R0, R1 => R0=6, Z=0
    expect(state2.flags.z).toBe(0);
    executeInstructionCycle(state2); // JZ 0 — not taken
    expect(state2.pc).toBe(4); // continues to next instruction
  });

  it('executes JNZ taken (Z=0)', () => {
    const state = createCpuState([0x85, 0x91, 0x21, 0xE0]);
    executeInstructionCycle(state); // LDI R0, 5
    executeInstructionCycle(state); // LDI R1, 1
    executeInstructionCycle(state); // ADD R0, R1 => R0=6, Z=0
    expect(state.flags.z).toBe(0);
    executeInstructionCycle(state); // JNZ 0 — taken
    expect(state.pc).toBe(0);
  });

  it('executes JNZ not taken (Z=1)', () => {
    // Z starts as 1
    const state = createCpuState([0xE5, 0x00]);
    executeInstructionCycle(state); // JNZ 5 — not taken (Z=1)
    expect(state.pc).toBe(1);
  });

  it('returns 4 micro-steps per cycle', () => {
    const state = createCpuState([0x83, 0x00]);
    const cycle = executeInstructionCycle(state);
    expect(cycle.steps.length).toBe(4);
    expect(cycle.steps[0].phase).toBe('fetch');
    expect(cycle.steps[1].phase).toBe('decode');
    expect(cycle.steps[2].phase).toBe('execute');
    expect(cycle.steps[3].phase).toBe('writeback');
  });

  it('micro-steps have descriptions', () => {
    const state = createCpuState([0x83]);
    const cycle = executeInstructionCycle(state);
    for (const step of cycle.steps) {
      expect(step.description).toBeTruthy();
    }
  });
});

// ─── runProgram ───

describe('runProgram', () => {
  it('runs "Add Two Numbers" correctly', () => {
    const prog = EXAMPLE_PROGRAMS[0];
    const cycles = runProgram(prog.program);
    expect(cycles.length).toBe(4); // LDI, LDI, ADD, HALT
    const finalState = cycles[cycles.length - 1].steps[3].stateAfter;
    expect(finalState.registers[0]).toBe(8);
    expect(finalState.registers[1]).toBe(5);
    expect(finalState.halted).toBe(true);
  });

  it('runs "Count Down" correctly', () => {
    const prog = EXAMPLE_PROGRAMS[1];
    const cycles = runProgram(prog.program);
    // LDI R0,5 + LDI R2,15 + 5 iterations (ADD+JNZ) + final (ADD where R0=0) + JNZ not taken + HALT
    // Iterations: 5->4, 4->3, 3->2, 2->1, 1->0
    // Each loop: ADD R0,R2 + JNZ 2
    // After LDI R0,5 and LDI R2,15:
    //   loop 1: ADD(5+15=4, c=1, z=0) + JNZ taken
    //   loop 2: ADD(4+15=3, c=1, z=0) + JNZ taken
    //   loop 3: ADD(3+15=2, c=1, z=0) + JNZ taken
    //   loop 4: ADD(2+15=1, c=1, z=0) + JNZ taken
    //   loop 5: ADD(1+15=0, c=1, z=1) + JNZ not taken
    //   HALT
    // Total: 2 + 5*2 + 1 = 13 cycles
    const finalState = cycles[cycles.length - 1].steps[3].stateAfter;
    expect(finalState.registers[0]).toBe(0);
    expect(finalState.halted).toBe(true);
  });

  it('runs "Bitwise Ops" correctly', () => {
    const prog = EXAMPLE_PROGRAMS[2];
    const cycles = runProgram(prog.program);
    expect(cycles.length).toBe(8); // 7 instructions + HALT
    const finalState = cycles[cycles.length - 1].steps[3].stateAfter;
    expect(finalState.registers[0]).toBe(6);   // XOR: 1100 ^ 1010 = 0110
    expect(finalState.registers[1]).toBe(10);  // unchanged
    expect(finalState.registers[2]).toBe(8);   // AND: 1100 & 1010 = 1000
    expect(finalState.registers[3]).toBe(14);  // OR:  1100 | 1010 = 1110
    expect(finalState.halted).toBe(true);
  });

  it('respects maxCycles limit', () => {
    // Infinite loop: JMP 0
    const cycles = runProgram([0xC0], 5);
    expect(cycles.length).toBe(5);
  });

  it('empty program halts immediately', () => {
    const cycles = runProgram([]);
    // All memory is 0x00 = HALT
    expect(cycles.length).toBe(1);
    const finalState = cycles[0].steps[3].stateAfter;
    expect(finalState.halted).toBe(true);
  });
});
