import { useState } from 'react';
import type { Bus4, ALUOp, Bit } from '../sim/types';
import { alu4 } from '../sim/alu';
import { bus4FromNumber, numberFromBus4, busToBinaryString } from '../sim/helpers';
import { Bus4Input } from '../components/Bus4Input';
import { ExplanationPanel } from '../components/ExplanationPanel';
import { FlowControllerBar } from '../components/flow/FlowControllerBar';
import { FlowNarration } from '../components/flow/FlowNarration';
import { useFlowController } from '../components/flow/useFlowController';
import { Block } from '../components/svg/Block';
import { Node } from '../components/svg/Node';
import { Wire } from '../components/svg/Wire';
import { SignalDefs } from '../components/svg/SignalDefs';
import { SvgTooltipLayer, SvgTooltipProvider } from '../components/svg/SvgTooltip';

const OPS: ALUOp[] = ['ADD', 'AND', 'OR', 'XOR', 'NOT_A'];

const OP_LABELS: Record<ALUOp, string> = {
  ADD: 'ADD',
  AND: 'AND',
  OR: 'OR',
  XOR: 'XOR',
  NOT_A: 'NOT(A)',
};

const ALU_FLOW = [
  ['A_input', 'B_input'],
  ['A_bus', 'B_bus'],
  ['op_ADD', 'op_AND', 'op_OR', 'op_XOR', 'op_NOT_A'],
  ['mux'],
  ['out_bus'],
  ['out_node', 'flags'],
];

const ALU_CALLOUTS = [
  'Inputs A and B are loaded.',
  'Signals travel along input buses to all operation blocks.',
  'All operations compute their results in parallel.',
  'The multiplexer selects the result of the chosen operation.',
  'The selected result propagates to the output bus.',
  'Output and flags (Zero, Carry) are ready.',
];

const busActive = (bus: Bus4): Bit => (bus.some((b) => b === 1) ? 1 : 0);

export function ALUPage() {
  const [busA, setBusA] = useState<Bus4>([0, 0, 0, 0]);
  const [busB, setBusB] = useState<Bus4>([0, 0, 0, 0]);
  const [op, setOp] = useState<ALUOp>('ADD');
  const flow = useFlowController(ALU_FLOW);
  const result = alu4(busA, busB, op);

  const narration =
    flow.mode !== 'instant' && flow.stepIndex >= 0
      ? ALU_CALLOUTS[flow.stepIndex] ?? ''
      : `${OP_LABELS[op]}(${numberFromBus4(busA)}, ${numberFromBus4(busB)}) = ${numberFromBus4(result.out)}`;

  const opHighlighted = (opName: ALUOp) => {
    if (flow.mode === 'instant') return opName === op;
    if (!flow.isHighlighted(`op_${opName}`)) return false;
    return opName === op;
  };

  const opDimmed = (opName: ALUOp) => {
    if (flow.mode === 'instant') return opName !== op;
    if (flow.isHighlighted(`op_${opName}`)) return opName !== op;
    return true;
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>ALU</h1>
        <p className="page-subtitle">Arithmetic Logic Unit — the brain of a processor</p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          <div className="controls-row">
            <Bus4Input value={busA} onChange={setBusA} label="A" />
            <Bus4Input value={busB} onChange={setBusB} label="B" />
            <div className="op-select">
              <label className="flow-label">Operation</label>
              <select
                value={op}
                onChange={(e) => setOp(e.target.value as ALUOp)}
                className="op-dropdown"
              >
                {OPS.map((o) => (
                  <option key={o} value={o}>{OP_LABELS[o]}</option>
                ))}
              </select>
            </div>
            <FlowControllerBar
              flow={flow}
              status={`A=${busToBinaryString(busA)} (${numberFromBus4(busA)}), B=${busToBinaryString(busB)} (${numberFromBus4(busB)}), OP=${op}, OUT=${busToBinaryString(result.out)} (${numberFromBus4(result.out)}), C=${result.c}, Z=${result.z}`}
            />
          </div>

          <FlowNarration text={narration} />

          <SvgTooltipProvider>
            <svg viewBox="0 0 750 420" className="circuit-svg">
              <SignalDefs />

              <text x={20} y={80} className="svg-label">A</text>
              <text x={20} y={95} fontSize={10} fill="#6f7f90" fontFamily="var(--mono)">
                {busToBinaryString(busA)}
              </text>
              <Node
                id="A_input"
                cx={55}
                cy={85}
                on={busActive(busA)}
                label="A bus"
                value={busToBinaryString(busA)}
                highlighted={flow.isHighlighted('A_input')}
                r={6}
              />

              <text x={20} y={330} className="svg-label">B</text>
              <text x={20} y={345} fontSize={10} fill="#6f7f90" fontFamily="var(--mono)">
                {busToBinaryString(busB)}
              </text>
              <Node
                id="B_input"
                cx={55}
                cy={335}
                on={busActive(busB)}
                label="B bus"
                value={busToBinaryString(busB)}
                highlighted={flow.isHighlighted('B_input')}
                r={6}
              />

              <Wire
                id="A_bus"
                d="M 61 85 L 150 85 L 150 210"
                on={busActive(busA)}
                label="A bus"
                value={busToBinaryString(busA)}
                highlighted={flow.isHighlighted('A_bus')}
              />
              <Wire
                id="B_bus"
                d="M 61 335 L 150 335 L 150 210"
                on={busActive(busB)}
                label="B bus"
                value={busToBinaryString(busB)}
                highlighted={flow.isHighlighted('B_bus')}
              />

              {OPS.map((opName, idx) => {
                const by = 40 + idx * 70;
                const active = opHighlighted(opName);
                const dimmed = opDimmed(opName);
                const opResult = alu4(busA, busB, opName);

                return (
                  <g key={opName} opacity={dimmed ? 0.35 : 1}>
                    <Wire
                      id={`op_${opName}_wire`}
                      d={`M 150 ${by + 25} L 200 ${by + 25}`}
                      on={busActive(busA) || busActive(busB) ? 1 : 0}
                      label={`→ ${opName}`}
                      highlighted={flow.isHighlighted(`op_${opName}`)}
                    />

                    <Block
                      id={`op_${opName}`}
                      x={200}
                      y={by}
                      w={130}
                      h={50}
                      title={OP_LABELS[opName]}
                      subtitle={`=${numberFromBus4(opResult.out)}`}
                      active={active}
                      highlighted={flow.isHighlighted(`op_${opName}`)}
                    />

                    <Wire
                      id={`op_${opName}_out`}
                      d={`M 330 ${by + 25} L 430 ${by + 25}`}
                      on={active ? 1 : 0}
                      label={`${opName} out`}
                      value={numberFromBus4(opResult.out)}
                      highlighted={active && flow.isHighlighted('mux')}
                    />
                  </g>
                );
              })}

              <Block
                id="mux"
                x={430}
                y={170}
                w={70}
                h={70}
                title="MUX"
                subtitle={`sel=${op}`}
                active={flow.isHighlighted('mux')}
                highlighted={flow.isHighlighted('mux')}
              />

              <Wire
                id="out_bus"
                d="M 500 205 L 590 205"
                on={busActive(result.out)}
                label="Out bus"
                value={busToBinaryString(result.out)}
                highlighted={flow.isHighlighted('out_bus')}
              />

              <Node
                id="out_node"
                cx={600}
                cy={205}
                on={busActive(result.out)}
                label="Out"
                value={numberFromBus4(result.out)}
                highlighted={flow.isHighlighted('out_node')}
                r={7}
              />

              <text x={620} y={195} className="svg-label">Out</text>
              <text x={620} y={212} className="svg-label">{busToBinaryString(result.out)}</text>

              <g opacity={flow.isHighlighted('flags') ? 1 : 0.6}>
                <rect x={610} y={240} width={110} height={60} rx={8} fill="#fdfcf9" stroke="#dcd5c9" />
                <text x={665} y={260} textAnchor="middle" fontSize={10} fill="#5b6b7c">Flags</text>
                <text x={630} y={285} fontSize={10} fill="#6f7f90" fontFamily="var(--mono)">Z</text>
                <text x={650} y={285} fontSize={12} fill="#1b2430" fontFamily="var(--mono)">{result.z}</text>
                <text x={680} y={285} fontSize={10} fill="#6f7f90" fontFamily="var(--mono)">C</text>
                <text x={700} y={285} fontSize={12} fill="#1b2430" fontFamily="var(--mono)">{result.c}</text>
              </g>
            </svg>
            <SvgTooltipLayer />
          </SvgTooltipProvider>
        </div>

        <ExplanationPanel title="ALU Operations" callout={narration}>
          <p>
            The ALU combines arithmetic and logic in one place. It performs the selected operation
            on both input buses in parallel, then a multiplexer selects the result.
          </p>
          <ul>
            <li><strong>ADD</strong> uses a ripple-carry adder</li>
            <li><strong>AND/OR/XOR</strong> process each bit independently</li>
            <li><strong>NOT(A)</strong> inverts every bit on the A bus</li>
          </ul>
        </ExplanationPanel>
      </div>
    </div>
  );
}
