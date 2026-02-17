import { useState } from 'react';
import type { Bit } from '../sim/types';
import { BitToggle } from '../components/BitToggle';
import { ExplanationPanel } from '../components/ExplanationPanel';
import { FlowControllerBar } from '../components/flow/FlowControllerBar';
import { FlowNarration } from '../components/flow/FlowNarration';
import { useFlowController } from '../components/flow/useFlowController';
import { Node } from '../components/svg/Node';
import { Wire } from '../components/svg/Wire';
import { SignalDefs } from '../components/svg/SignalDefs';
import { SvgTooltipLayer, SvgTooltipProvider } from '../components/svg/SvgTooltip';

const FLOW_SEQUENCE = [
  ['A_node'],
  ['A_wire'],
  ['A_out'],
  ['B_node'],
  ['B_wire'],
  ['B_out'],
];

const CALLOUTS = [
  'Input A is activated, setting the voltage at its node.',
  'Signal A travels along the wire toward the output.',
  'Signal A arrives at the output node.',
  'Input B is activated, setting its node state.',
  'Signal B travels along its wire.',
  'Signal B arrives at the output node.',
];

export function BitsPage() {
  const [a, setA] = useState<Bit>(0);
  const [b, setB] = useState<Bit>(0);
  const flow = useFlowController(FLOW_SEQUENCE);

  const narration =
    flow.mode !== 'instant' && flow.stepIndex >= 0
      ? CALLOUTS[flow.stepIndex] ?? ''
      : 'Toggle the switches and watch signals flow through the quiet circuit.';

  return (
    <div className="page">
      <div className="page-header">
        <h1>Bits</h1>
        <p className="page-subtitle">Binary basics — the foundation of digital logic</p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          <div className="controls-row">
            <div className="input-group">
              <BitToggle value={a} onChange={setA} label="A" />
              <BitToggle value={b} onChange={setB} label="B" />
            </div>
            <FlowControllerBar
              flow={flow}
              status={`A=${a} (${a}), B=${b} (${b})`}
            />
          </div>

          <FlowNarration text={narration} />

          <SvgTooltipProvider>
            <svg viewBox="0 0 600 200" className="circuit-svg">
              <SignalDefs />

              <text x={60} y={65} textAnchor="middle" className="svg-label">A</text>
              <text x={60} y={155} textAnchor="middle" className="svg-label">B</text>
              <text x={500} y={65} textAnchor="middle" className="svg-label">A = {a}</text>
              <text x={500} y={155} textAnchor="middle" className="svg-label">B = {b}</text>

              <Node id="A_node" cx={100} cy={70} on={a} label="A" highlighted={flow.isHighlighted('A_node')} />
              <Wire id="A_wire" d="M 105 70 L 440 70" on={a} label="A" highlighted={flow.isHighlighted('A_wire')} />
              <Node id="A_out" cx={450} cy={70} on={a} label="A out" highlighted={flow.isHighlighted('A_out')} />

              <Node id="B_node" cx={100} cy={150} on={b} label="B" highlighted={flow.isHighlighted('B_node')} />
              <Wire id="B_wire" d="M 105 150 L 440 150" on={b} label="B" highlighted={flow.isHighlighted('B_wire')} />
              <Node id="B_out" cx={450} cy={150} on={b} label="B out" highlighted={flow.isHighlighted('B_out')} />

              {[...Array(5)].map((_, i) => (
                <circle key={i} cx={160 + i * 70} cy={110} r={1} fill="#e6e1d7" />
              ))}
            </svg>
            <SvgTooltipLayer />
          </SvgTooltipProvider>

          <div className="output-display">
            <div className="output-card">
              <span className="output-label">A</span>
              <span className={`output-bit ${a ? 'output-bit-on' : ''}`}>{a}</span>
              <span className="output-sub">decimal: {a}</span>
            </div>
            <div className="output-card">
              <span className="output-label">B</span>
              <span className={`output-bit ${b ? 'output-bit-on' : ''}`}>{b}</span>
              <span className="output-sub">decimal: {b}</span>
            </div>
          </div>
        </div>

        <ExplanationPanel title="What are bits?" callout={narration}>
          <p>
            A <strong>bit</strong> is the smallest unit of data in a computer.
            It has exactly two possible values: <code>0</code> (off) or <code>1</code> (on).
          </p>
          <ul>
            <li>Electricity flows through a wire as a <strong>signal</strong></li>
            <li>High voltage = <code>1</code>, Low voltage = <code>0</code></li>
            <li>Everything a computer does starts with these binary signals</li>
          </ul>
          <p>
            Toggle the switches above to see how signal <code>1</code> makes a wire
            glow and a node fill, while <code>0</code> leaves them dim.
          </p>
        </ExplanationPanel>
      </div>
    </div>
  );
}
