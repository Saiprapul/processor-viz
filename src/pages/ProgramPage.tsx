import { useState, useMemo } from 'react';
import {
  runProgram,
  decodeInstruction,
  instructionToHex,
  instructionToBinary,
  EXAMPLE_PROGRAMS,
} from '../sim/cpu';
import type { CpuState, CpuPhase, DecodedInstruction, InstructionCycle } from '../sim/cpu';
import { bus4FromNumber, busToBinaryString } from '../sim/helpers';
import { ExplanationPanel } from '../components/ExplanationPanel';
import { FlowControllerBar } from '../components/flow/FlowControllerBar';
import { FlowNarration } from '../components/flow/FlowNarration';
import { useFlowController } from '../components/flow/useFlowController';
import { Block } from '../components/svg/Block';
import { Wire } from '../components/svg/Wire';
import { SignalDefs } from '../components/svg/SignalDefs';
import { SvgTooltipLayer, SvgTooltipProvider } from '../components/svg/SvgTooltip';

// ─── Phase Indicator ───

function PhaseIndicator({ phase, mode }: { phase: CpuPhase | null; mode: string }) {
  const phases: CpuPhase[] = ['fetch', 'decode', 'execute', 'writeback'];
  const labels: Record<CpuPhase, string> = {
    fetch: 'Fetch',
    decode: 'Decode',
    execute: 'Execute',
    writeback: 'Writeback',
  };
  const currentIdx = phase ? phases.indexOf(phase) : -1;

  return (
    <div className="phase-indicator">
      {phases.map((p, i) => {
        let cls = 'phase-step';
        if (mode === 'instant') {
          cls += ' phase-step-done';
        } else if (i === currentIdx) {
          cls += ' phase-step-active';
        } else if (i < currentIdx) {
          cls += ' phase-step-done';
        }
        return (
          <div key={p} className={cls}>
            {labels[p]}
          </div>
        );
      })}
    </div>
  );
}

// ─── Memory Panel (SVG) ───

function MemoryPanel({
  memory,
  pc,
  highlighted,
}: {
  memory: number[];
  pc: number;
  highlighted: boolean;
}) {
  const cellH = 24;
  const cellW = 110;
  const startX = 25;
  const startY = 10;

  return (
    <g>
      <text x={startX} y={startY} className="svg-label" fontSize={10} fontWeight={700}>
        Memory
      </text>
      {memory.map((val, i) => {
        const y = startY + 8 + i * cellH;
        const isActive = i === pc;
        return (
          <g key={i}>
            <rect
              x={startX}
              y={y}
              width={cellW}
              height={cellH - 2}
              rx={3}
              className={isActive ? 'mem-cell mem-cell-active' : 'mem-cell'}
            />
            <text
              x={startX + 4}
              y={y + 15}
              fontSize={8}
              fontFamily="var(--mono)"
              fill={isActive ? 'var(--accent-strong)' : 'var(--text-dim)'}
            >
              {i.toString().padStart(2, ' ')}
            </text>
            <text
              x={startX + 22}
              y={y + 15}
              fontSize={9}
              fontFamily="var(--mono)"
              fontWeight={isActive ? 700 : 400}
              fill={isActive ? 'var(--text)' : 'var(--text-secondary)'}
            >
              {instructionToBinary(val)}
            </text>
            <text
              x={startX + cellW - 4}
              y={y + 15}
              fontSize={8}
              fontFamily="var(--mono)"
              fill={isActive ? 'var(--accent-strong)' : 'var(--text-dim)'}
              textAnchor="end"
            >
              {instructionToHex(val)}
            </text>
            {isActive && highlighted && (
              <polygon
                points={`${startX - 10},${y + 5} ${startX - 2},${y + cellH / 2 - 1} ${startX - 10},${y + cellH - 7}`}
                className="pc-arrow"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

// ─── CPU Datapath (SVG) ───

function CpuDatapath({
  state,
  decoded,
  phase,
  flow,
}: {
  state: CpuState;
  decoded: DecodedInstruction | null;
  phase: CpuPhase | null;
  flow: ReturnType<typeof useFlowController>;
}) {
  const ox = 160; // offset from left (memory panel width)
  const raw = decoded?.raw ?? state.memory[state.pc & 0xF];
  const isFetch = flow.isHighlighted('pc') || flow.isHighlighted('ir');
  const isDecode = flow.isHighlighted('decoder');
  const isExec = flow.isHighlighted('alu');
  const isRegActive = (i: number) => flow.isHighlighted(`reg_${i}`);

  return (
    <g>
      {/* PC Block */}
      <Block
        id="pc"
        x={ox}
        y={20}
        w={70}
        h={40}
        title="PC"
        subtitle={`${state.pc}`}
        active={isFetch}
        highlighted={flow.isHighlighted('pc')}
      />

      {/* Wire: PC -> Memory */}
      <Wire
        id="pc_mem_wire"
        d={`M ${ox - 5} 40 L ${ox + 1} 40`}
        on={isFetch ? 1 : 0}
        label="Address bus"
        value={state.pc}
        highlighted={flow.isHighlighted('pc')}
      />

      {/* Wire: Memory -> IR */}
      <Wire
        id="mem_ir_wire"
        d={`M ${ox + 70} 40 L ${ox + 100} 40`}
        on={isFetch ? 1 : 0}
        label="Data bus"
        value={instructionToHex(raw)}
        highlighted={flow.isHighlighted('ir')}
      />

      {/* IR Block */}
      <Block
        id="ir"
        x={ox + 100}
        y={20}
        w={100}
        h={40}
        title="IR"
        subtitle={instructionToHex(raw)}
        active={isFetch || isDecode}
        highlighted={flow.isHighlighted('ir')}
      />

      {/* Wire: IR -> Decoder */}
      <Wire
        id="ir_dec_wire"
        d={`M ${ox + 200} 40 L ${ox + 230} 40`}
        on={isDecode ? 1 : 0}
        label="Instruction"
        value={decoded?.mnemonic ?? '—'}
        highlighted={flow.isHighlighted('decoder')}
      />

      {/* Decoder Block */}
      <Block
        id="decoder"
        x={ox + 230}
        y={15}
        w={100}
        h={50}
        title="Decoder"
        subtitle={decoded?.mnemonic ?? '—'}
        active={isDecode}
        highlighted={flow.isHighlighted('decoder')}
      />

      {/* Register file */}
      <text x={ox + 10} y={100} className="svg-label" fontSize={10} fontWeight={700}>
        Registers
      </text>
      {[0, 1, 2, 3].map((i) => {
        const rx = ox + 10 + i * 95;
        const ry = 110;
        const active = isRegActive(i);
        return (
          <g key={i}>
            <Block
              id={`reg_${i}`}
              x={rx}
              y={ry}
              w={85}
              h={40}
              title={`R${i}`}
              subtitle={`${state.registers[i]} (${busToBinaryString(bus4FromNumber(state.registers[i]))})`}
              active={active}
              highlighted={flow.isHighlighted(`reg_${i}`)}
            />
          </g>
        );
      })}

      {/* Wires: Decoder -> Registers */}
      {decoded?.rd !== undefined && (
        <Wire
          id="dec_reg_rd"
          d={`M ${ox + 280} 65 L ${ox + 280} 90 L ${ox + 10 + decoded.rd * 95 + 42} 90 L ${ox + 10 + decoded.rd * 95 + 42} 110`}
          on={isDecode || isExec ? 1 : 0}
          label={`Rd: R${decoded.rd}`}
          value={state.registers[decoded.rd]}
          highlighted={flow.isHighlighted('decoder') || flow.isHighlighted(`reg_${decoded.rd}`)}
        />
      )}

      {/* ALU Block */}
      <Block
        id="alu"
        x={ox + 120}
        y={180}
        w={130}
        h={55}
        title="ALU"
        subtitle={decoded?.type === 'alu' ? decoded.mnemonic : '—'}
        active={isExec}
        highlighted={flow.isHighlighted('alu')}
      />

      {/* Wire from registers to ALU */}
      {decoded?.type === 'alu' && decoded.rd !== undefined && (
        <Wire
          id="reg_alu_a"
          d={`M ${ox + 10 + decoded.rd * 95 + 42} 150 L ${ox + 10 + decoded.rd * 95 + 42} 168 L ${ox + 155} 168 L ${ox + 155} 180`}
          on={isExec ? 1 : 0}
          label={`A: R${decoded.rd}`}
          value={state.registers[decoded.rd]}
          highlighted={flow.isHighlighted('alu')}
        />
      )}
      {decoded?.type === 'alu' && decoded.rs !== undefined && (
        <Wire
          id="reg_alu_b"
          d={`M ${ox + 10 + decoded.rs * 95 + 42} 150 L ${ox + 10 + decoded.rs * 95 + 42} 164 L ${ox + 215} 164 L ${ox + 215} 180`}
          on={isExec ? 1 : 0}
          label={`B: R${decoded.rs}`}
          value={state.registers[decoded.rs]}
          highlighted={flow.isHighlighted('alu')}
        />
      )}

      {/* Writeback wire from ALU back to register */}
      {decoded?.type === 'alu' && decoded.rd !== undefined && (
        <Wire
          id="alu_wb"
          d={`M ${ox + 185} 235 L ${ox + 185} 260 L ${ox + 400} 260 L ${ox + 400} 135 L ${ox + 10 + decoded.rd * 95 + 85} 135`}
          on={flow.isHighlighted(`reg_${decoded.rd}`) && phase === 'writeback' ? 1 : 0}
          label="Writeback"
          highlighted={flow.isHighlighted(`reg_${decoded.rd}`) && phase === 'writeback'}
        />
      )}

      {/* Flags display in SVG */}
      <g opacity={flow.isHighlighted('flags') || flow.mode === 'instant' ? 1 : 0.5}>
        <rect x={ox + 280} y={190} width={90} height={40} rx={6} fill="#fdfcf9" stroke="#dcd5c9" />
        <text x={ox + 325} y={206} textAnchor="middle" fontSize={9} fill="#5b6b7c">
          Flags
        </text>
        <text x={ox + 298} y={222} fontSize={9} fill="#6f7f90" fontFamily="var(--mono)">
          Z={state.flags.z}
        </text>
        <text x={ox + 338} y={222} fontSize={9} fill="#6f7f90" fontFamily="var(--mono)">
          C={state.flags.c}
        </text>
      </g>
    </g>
  );
}

// ─── Instruction Breakdown (HTML) ───

function InstructionBreakdown({ decoded }: { decoded: DecodedInstruction | null }) {
  if (!decoded) return null;

  const binary = instructionToBinary(decoded.raw);
  const bits = binary.split('');

  const getBitClass = (idx: number): string => {
    if (idx < 4) return 'instr-bit instr-bit-opcode'; // bits 7-4
    switch (decoded.type) {
      case 'alu':
      case 'move':
        return idx < 6 ? 'instr-bit instr-bit-rd' : 'instr-bit instr-bit-rs';
      case 'load':
        return 'instr-bit instr-bit-imm';
      case 'jump':
        return 'instr-bit instr-bit-imm';
      default:
        return 'instr-bit instr-bit-unused';
    }
  };

  const legend: { label: string; color: string }[] = [
    { label: 'Opcode', color: '#3b82f6' },
  ];
  if (decoded.type === 'alu' || decoded.type === 'move') {
    legend.push({ label: 'Rd', color: '#22c55e' });
    if (decoded.rs !== undefined) legend.push({ label: 'Rs', color: '#f59e0b' });
  }
  if (decoded.type === 'load' || decoded.type === 'jump') {
    legend.push({ label: decoded.type === 'load' ? 'Immediate' : 'Address', color: '#a855f7' });
  }

  return (
    <div className="instruction-breakdown">
      <div className="instr-breakdown-title">Instruction Breakdown</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span className="instr-mnemonic">{decoded.description}</span>
        <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem', fontFamily: 'var(--mono)' }}>
          {instructionToHex(decoded.raw)}
        </span>
      </div>
      <div className="instr-bits-row">
        {bits.map((bit, i) => (
          <span key={i}>
            <span className={getBitClass(i)}>{bit}</span>
            {i === 3 && <span className="instr-bit-sep" />}
          </span>
        ))}
      </div>
      <div className="instr-legend">
        {legend.map((l) => (
          <span key={l.label} className="instr-legend-item">
            <span className="instr-legend-swatch" style={{ background: l.color }} />
            {l.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Register Panel (HTML) ───

function RegisterPanel({
  state,
  decoded,
}: {
  state: CpuState;
  decoded: DecodedInstruction | null;
}) {
  const activeRegs = new Set<number>();
  if (decoded?.rd !== undefined) activeRegs.add(decoded.rd);
  if (decoded?.rs !== undefined) activeRegs.add(decoded.rs);

  return (
    <div className="register-panel">
      <div className="register-panel-title">Registers</div>
      {state.registers.map((val, i) => (
        <div
          key={i}
          className={`register-card ${activeRegs.has(i) ? 'register-card-active' : ''}`}
        >
          <span className="reg-name">R{i}</span>
          <span className="reg-binary">{busToBinaryString(bus4FromNumber(val))}</span>
          <span className="reg-decimal">={val}</span>
        </div>
      ))}
      <div className="flags-display">
        <span className="flag-item">
          <span className="flag-name">Z</span>
          <span className={`flag-val ${state.flags.z ? 'flag-val-on' : 'flag-val-off'}`}>
            {state.flags.z}
          </span>
        </span>
        <span className="flag-item">
          <span className="flag-name">C</span>
          <span className={`flag-val ${state.flags.c ? 'flag-val-on' : 'flag-val-off'}`}>
            {state.flags.c}
          </span>
        </span>
      </div>
      <div className="cycle-info">Cycle: {state.cycleCount}</div>
    </div>
  );
}

// ─── Main Page ───

export function ProgramPage() {
  const [programIdx, setProgramIdx] = useState(0);
  const program = EXAMPLE_PROGRAMS[programIdx];

  const cycles = useMemo(() => runProgram(program.program), [program]);

  // Flatten micro-steps into a flow sequence
  // Each cycle has 4 steps, each step is one element in the sequence
  const flowSequence = useMemo(() => {
    return cycles.flatMap((cycle) =>
      cycle.steps.map((step) => step.activeElements)
    );
  }, [cycles]);

  const flow = useFlowController(flowSequence, {
    baseIntervalMs: 1100,
    highlightMode: 'focus',
  });

  // Derive current state from step index
  const totalMicroSteps = cycles.length * 4;
  const currentMicroIdx = flow.mode === 'instant' ? totalMicroSteps - 1 : flow.stepIndex;
  const currentCycleIdx = currentMicroIdx >= 0 ? Math.floor(currentMicroIdx / 4) : 0;
  const currentPhaseIdx = currentMicroIdx >= 0 ? currentMicroIdx % 4 : -1;
  const phases: CpuPhase[] = ['fetch', 'decode', 'execute', 'writeback'];
  const currentPhase = currentPhaseIdx >= 0 ? phases[currentPhaseIdx] : null;

  const currentCycle: InstructionCycle | null = cycles[currentCycleIdx] ?? null;
  const currentStep = currentCycle && currentPhaseIdx >= 0
    ? currentCycle.steps[currentPhaseIdx]
    : null;

  // For display, use the stateAfter of the current micro-step, or stateAfter of last step
  const displayState: CpuState = currentStep
    ? currentStep.stateAfter
    : cycles.length > 0
      ? cycles[cycles.length - 1].steps[3].stateAfter
      : { pc: 0, registers: [0, 0, 0, 0], flags: { z: 1, c: 0 }, memory: program.program.concat(new Array(16 - program.program.length).fill(0)), halted: false, cycleCount: 0 };

  const decoded = currentCycle?.instruction ?? null;

  const narration = flow.mode !== 'instant' && currentStep
    ? currentStep.description
    : cycles.length > 0
      ? `Program "${program.name}" — ${cycles.length} cycles, ${displayState.halted ? 'halted' : 'running'}`
      : 'Select a program to begin';

  const handleProgramChange = (idx: number) => {
    setProgramIdx(idx);
    flow.reset();
  };

  // Memory for SVG - use state before fetch for current cycle, so PC points correctly
  const memoryState = currentStep
    ? currentStep.stateBefore
    : displayState;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Program Execution</h1>
        <p className="page-subtitle">
          Watch a program execute as binary — fetch, decode, execute, writeback
        </p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          <div className="program-selector">
            {EXAMPLE_PROGRAMS.map((p, i) => (
              <button
                key={i}
                className={`program-btn ${i === programIdx ? 'program-btn-active' : ''}`}
                onClick={() => handleProgramChange(i)}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="controls-row">
            <FlowControllerBar
              flow={flow}
              status={`PC=${displayState.pc} | R0=${displayState.registers[0]} R1=${displayState.registers[1]} R2=${displayState.registers[2]} R3=${displayState.registers[3]} | Z=${displayState.flags.z} C=${displayState.flags.c}`}
            />
          </div>

          <FlowNarration text={narration} />

          <PhaseIndicator phase={currentPhase} mode={flow.mode} />

          <div className="cpu-viz-layout">
            <div className="cpu-viz-main">
              <SvgTooltipProvider>
                <svg viewBox="0 0 760 300" className="circuit-svg">
                  <SignalDefs />
                  <MemoryPanel
                    memory={displayState.memory}
                    pc={memoryState.pc}
                    highlighted={flow.isHighlighted('memory') || flow.mode === 'instant'}
                  />
                  <CpuDatapath
                    state={displayState}
                    decoded={decoded}
                    phase={currentPhase}
                    flow={flow}
                  />
                </svg>
                <SvgTooltipLayer />
              </SvgTooltipProvider>
            </div>

            <div className="cpu-viz-side">
              <RegisterPanel state={displayState} decoded={decoded} />
            </div>
          </div>

          <InstructionBreakdown decoded={decoded} />
        </div>

        <ExplanationPanel
          title="The Fetch-Decode-Execute Cycle"
          callout={program.description}
        >
          <p>
            Every instruction a CPU runs goes through the same cycle:
          </p>
          <ul>
            <li>
              <strong>Fetch</strong> — The PC (Program Counter) tells the CPU which memory
              address to read. The instruction bytes are loaded into the IR (Instruction Register).
            </li>
            <li>
              <strong>Decode</strong> — The decoder splits the instruction into its opcode
              and operands, determining what operation to perform and which registers to use.
            </li>
            <li>
              <strong>Execute</strong> — The ALU performs the operation (add, AND, etc.) or
              the control unit processes jumps and loads.
            </li>
            <li>
              <strong>Writeback</strong> — Results are written back to registers, flags are
              updated, and the PC advances to the next instruction (or jumps).
            </li>
          </ul>
          <p>
            This tiny CPU uses the <strong>PV-8</strong> instruction set: 8-bit instructions
            with 4-bit data, 4 registers, and 16 memory addresses. It reuses the same ALU
            you explored earlier!
          </p>
        </ExplanationPanel>
      </div>
    </div>
  );
}
