import { useState } from 'react';
import type { Bit, GateType } from '../sim/types';
import { evaluateGate } from '../sim/gates';
import { BitToggle } from '../components/BitToggle';
import { GateSymbol } from '../components/GateSymbol';
import { ExplanationPanel } from '../components/ExplanationPanel';
import { FlowControllerBar } from '../components/flow/FlowControllerBar';
import { FlowNarration } from '../components/flow/FlowNarration';
import { useFlowController } from '../components/flow/useFlowController';
import { Node } from '../components/svg/Node';
import { Wire } from '../components/svg/Wire';
import { SignalDefs } from '../components/svg/SignalDefs';
import { SvgTooltipLayer, SvgTooltipProvider } from '../components/svg/SvgTooltip';

const GATE_TYPES: GateType[] = ['AND', 'OR', 'XOR', 'NOT'];

const FLOW_SEQUENCE = [
  ['A_node', 'B_node'],
  ['A_wire', 'B_wire'],
  ['gate_body'],
  ['out_wire'],
  ['out_node'],
];

const CALLOUTS = [
  'Input nodes are activated with their current values.',
  'Signals travel along wires into the gate.',
  'The gate evaluates the logic function on its inputs.',
  'The output signal propagates along the output wire.',
  'The result arrives at the output node.',
];

const TRUTH_TABLES: Record<GateType, { inputs: [Bit, Bit][]; fn: (a: Bit, b: Bit) => Bit }> = {
  AND: { inputs: [[0, 0], [0, 1], [1, 0], [1, 1]], fn: (a, b) => evaluateGate('AND', a, b) },
  OR: { inputs: [[0, 0], [0, 1], [1, 0], [1, 1]], fn: (a, b) => evaluateGate('OR', a, b) },
  XOR: { inputs: [[0, 0], [0, 1], [1, 0], [1, 1]], fn: (a, b) => evaluateGate('XOR', a, b) },
  NOT: { inputs: [[0, 0], [1, 0]], fn: (a) => evaluateGate('NOT', a) },
};

export function GatesPage() {
  const [a, setA] = useState<Bit>(0);
  const [b, setB] = useState<Bit>(0);
  const [gate, setGate] = useState<GateType>('AND');
  const flow = useFlowController(FLOW_SEQUENCE);

  const isNot = gate === 'NOT';
  const output = isNot ? evaluateGate('NOT', a) : evaluateGate(gate as 'AND', a, b);
  const tt = TRUTH_TABLES[gate];

  const narration =
    flow.mode !== 'instant' && flow.stepIndex >= 0
      ? CALLOUTS[flow.stepIndex] ?? ''
      : `${gate} gate: inputs determine the output via boolean logic.`;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gates</h1>
        <p className="page-subtitle">Logic gates — the decision-makers of a circuit</p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          <div className="controls-row">
            <div className="input-group">
              <BitToggle value={a} onChange={setA} label="A" />
              {!isNot && <BitToggle value={b} onChange={setB} label="B" />}
            </div>
            <div className="flow-mode-buttons gate-select">
              {GATE_TYPES.map((g) => (
                <button
                  key={g}
                  className={`flow-btn ${gate === g ? 'flow-btn-active' : ''}`}
                  onClick={() => setGate(g)}
                >
                  {g}
                </button>
              ))}
            </div>
            <FlowControllerBar
              flow={flow}
              status={
                isNot
                  ? `A=${a}, Gate=${gate}, Out=${output}`
                  : `A=${a}, B=${b}, Gate=${gate}, Out=${output}`
              }
            />
          </div>

          <FlowNarration text={narration} />

          <SvgTooltipProvider>
            <svg viewBox="0 0 600 240" className="circuit-svg">
              <SignalDefs />

              <text x={40} y={isNot ? 125 : 95} className="svg-label">A</text>
              {!isNot && <text x={40} y={165} className="svg-label">B</text>}

              <Node id="A_node" cx={70} cy={isNot ? 120 : 90} on={a} label="A" highlighted={flow.isHighlighted('A_node')} />
              {!isNot && (
                <Node id="B_node" cx={70} cy={160} on={b} label="B" highlighted={flow.isHighlighted('B_node')} />
              )}

              <Wire
                id="A_wire"
                d={isNot ? 'M 75 120 L 260 120' : 'M 75 90 L 250 90 L 260 110'}
                on={a}
                label="A"
                highlighted={flow.isHighlighted('A_wire')}
              />
              {!isNot && (
                <Wire
                  id="B_wire"
                  d="M 75 160 L 250 160 L 260 130"
                  on={b}
                  label="B"
                  highlighted={flow.isHighlighted('B_wire')}
                />
              )}

              <GateSymbol
                type={gate}
                x={300}
                y={120}
                active={flow.isHighlighted('gate_body')}
                scale={1.3}
              />

              <Wire
                id="out_wire"
                d="M 340 120 L 490 120"
                on={output}
                label="Out"
                highlighted={flow.isHighlighted('out_wire')}
              />

              <Node id="out_node" cx={500} cy={120} on={output} label="Out" highlighted={flow.isHighlighted('out_node')} />

              <text x={520} y={125} className="svg-label">= {output}</text>
            </svg>
            <SvgTooltipLayer />
          </SvgTooltipProvider>

          <div className="truth-table-container">
            <table className="truth-table">
              <thead>
                <tr>
                  <th>A</th>
                  {!isNot && <th>B</th>}
                  <th>Out</th>
                </tr>
              </thead>
              <tbody>
                {tt.inputs.map(([ia, ib], idx) => {
                  const out = tt.fn(ia, ib);
                  const isActive = isNot ? ia === a : (ia === a && ib === b);
                  return (
                    <tr key={idx} className={isActive ? 'tt-active' : ''}>
                      <td>{ia}</td>
                      {!isNot && <td>{ib}</td>}
                      <td className={out === 1 ? 'tt-on' : ''}>{out}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <ExplanationPanel title={`${gate} Gate`} callout={narration}>
          {gate === 'AND' && (
            <>
              <p>The AND gate outputs <code>1</code> only when <strong>both</strong> inputs are <code>1</code>.</p>
              <ul>
                <li>Think of it as "both must be true"</li>
                <li>Used for masking bits and conditional logic</li>
              </ul>
            </>
          )}
          {gate === 'OR' && (
            <>
              <p>The OR gate outputs <code>1</code> when <strong>at least one</strong> input is <code>1</code>.</p>
              <ul>
                <li>Think of it as "either one works"</li>
                <li>Used to combine signals and set bits</li>
              </ul>
            </>
          )}
          {gate === 'XOR' && (
            <>
              <p>The XOR gate outputs <code>1</code> when inputs are <strong>different</strong>.</p>
              <ul>
                <li>Think of it as "one or the other, but not both"</li>
                <li>Critical building block for adders and checksums</li>
              </ul>
            </>
          )}
          {gate === 'NOT' && (
            <>
              <p>The NOT gate <strong>inverts</strong> its single input.</p>
              <ul>
                <li><code>0</code> becomes <code>1</code>, and vice versa</li>
                <li>Also called an inverter</li>
              </ul>
            </>
          )}
        </ExplanationPanel>
      </div>
    </div>
  );
}
