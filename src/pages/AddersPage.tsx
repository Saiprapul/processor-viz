import { useMemo, useState } from 'react';
import type { Bit, Bus4 } from '../sim/types';
import { halfAdder, fullAdder, rippleAdd4 } from '../sim/adders';
import { bus4FromNumber, numberFromBus4, busToBinaryString } from '../sim/helpers';
import { BitToggle } from '../components/BitToggle';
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

type AdderTab = 'half' | 'full' | 'ripple';

export function AddersPage() {
  const [tab, setTab] = useState<AdderTab>('half');

  return (
    <div className="page">
      <div className="page-header">
        <h1>Adders</h1>
        <p className="page-subtitle">Building addition from logic gates</p>
      </div>

      <div className="tab-bar">
        {([['half', 'Half Adder'], ['full', 'Full Adder'], ['ripple', '4-bit Ripple Carry']] as const).map(
          ([key, label]) => (
            <button
              key={key}
              className={`tab-btn ${tab === key ? 'tab-btn-active' : ''}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          )
        )}
      </div>

      {tab === 'half' && <HalfAdderView />}
      {tab === 'full' && <FullAdderView />}
      {tab === 'ripple' && <RippleCarryView />}
    </div>
  );
}

/* ─── Half Adder ─── */

const HA_FLOW = [
  ['A_node', 'B_node'],
  ['A_wire', 'B_wire'],
  ['xor_block', 'and_block'],
  ['sum_wire', 'carry_wire'],
  ['sum_node', 'carry_node'],
];

const HA_CALLOUTS = [
  'Input bits A and B are set.',
  'Signals travel to the XOR and AND blocks.',
  'XOR computes the sum; AND computes the carry.',
  'Results propagate along output wires.',
  'Sum and Carry outputs are ready.',
];

function HalfAdderView() {
  const [a, setA] = useState<Bit>(0);
  const [b, setB] = useState<Bit>(0);
  const flow = useFlowController(HA_FLOW);
  const result = halfAdder(a, b);

  const narration =
    flow.mode !== 'instant' && flow.stepIndex >= 0
      ? HA_CALLOUTS[flow.stepIndex] ?? ''
      : 'A half adder adds two single bits, producing a sum and a carry.';

  return (
    <div className="page-content">
      <div className="circuit-area">
        <div className="controls-row">
          <div className="input-group">
            <BitToggle value={a} onChange={setA} label="A" />
            <BitToggle value={b} onChange={setB} label="B" />
          </div>
          <FlowControllerBar
            flow={flow}
            status={`A=${a}, B=${b}, Sum=${result.sum}, Carry=${result.carry}`}
          />
        </div>

        <FlowNarration text={narration} />

        <SvgTooltipProvider>
          <svg viewBox="0 0 620 260" className="circuit-svg">
            <SignalDefs />

            <text x={40} y={85} className="svg-label">A</text>
            <text x={40} y={185} className="svg-label">B</text>

            <Node id="A_node" cx={70} cy={80} on={a} label="A" highlighted={flow.isHighlighted('A_node')} />
            <Node id="B_node" cx={70} cy={180} on={b} label="B" highlighted={flow.isHighlighted('B_node')} />

            <Wire id="A_wire" d="M 75 80 L 200 80 L 220 90" on={a} label="A" highlighted={flow.isHighlighted('A_wire')} />
            <Wire id="A_wire_2" d="M 75 80 L 200 80 L 200 160 L 220 160" on={a} label="A" highlighted={flow.isHighlighted('A_wire')} />
            <Wire id="B_wire" d="M 75 180 L 180 180 L 180 110 L 220 110" on={b} label="B" highlighted={flow.isHighlighted('B_wire')} />
            <Wire id="B_wire_2" d="M 75 180 L 220 180" on={b} label="B" highlighted={flow.isHighlighted('B_wire')} />

            <Block
              id="xor_block"
              x={220}
              y={75}
              w={90}
              h={50}
              title="XOR"
              active={flow.isHighlighted('xor_block')}
              highlighted={flow.isHighlighted('xor_block')}
            />

            <Block
              id="and_block"
              x={220}
              y={145}
              w={90}
              h={50}
              title="AND"
              active={flow.isHighlighted('and_block')}
              highlighted={flow.isHighlighted('and_block')}
            />

            <Wire id="sum_wire" d="M 310 100 L 490 100" on={result.sum} label="Sum" highlighted={flow.isHighlighted('sum_wire')} />
            <Wire id="carry_wire" d="M 310 170 L 490 170" on={result.carry} label="Carry" highlighted={flow.isHighlighted('carry_wire')} />

            <Node id="sum_node" cx={500} cy={100} on={result.sum} label="Sum" highlighted={flow.isHighlighted('sum_node')} />
            <Node id="carry_node" cx={500} cy={170} on={result.carry} label="Carry" highlighted={flow.isHighlighted('carry_node')} />

            <text x={520} y={105} className="svg-label">Sum = {result.sum}</text>
            <text x={520} y={175} className="svg-label">Carry = {result.carry}</text>
          </svg>
          <SvgTooltipLayer />
        </SvgTooltipProvider>

        <div className="output-display">
          <div className="output-card">
            <span className="output-label">Sum</span>
            <span className={`output-bit ${result.sum ? 'output-bit-on' : ''}`}>{result.sum}</span>
          </div>
          <div className="output-card">
            <span className="output-label">Carry</span>
            <span className={`output-bit ${result.carry ? 'output-bit-on' : ''}`}>{result.carry}</span>
          </div>
        </div>
      </div>

      <ExplanationPanel title="Half Adder" callout={narration}>
        <p>
          A half adder adds two single bits. It uses an <strong>XOR</strong> block
          for the sum and an <strong>AND</strong> block for the carry.
        </p>
        <ul>
          <li><strong>Sum</strong> = A XOR B</li>
          <li><strong>Carry</strong> = A AND B</li>
          <li>It is "half" because it cannot accept a carry-in from a previous stage</li>
        </ul>
      </ExplanationPanel>
    </div>
  );
}

/* ─── Full Adder ─── */

const FA_FLOW = [
  ['A_node', 'B_node', 'Cin_node'],
  ['A_wire', 'B_wire', 'Cin_wire'],
  ['ha1_block'],
  ['ha2_block'],
  ['or_block'],
  ['sum_wire', 'cout_wire'],
  ['sum_node', 'cout_node'],
];

const FA_CALLOUTS = [
  'Inputs A, B, and Carry-in are set.',
  'Signals travel to the first half adder.',
  'Half adder #1 computes the partial sum and carry.',
  'Half adder #2 adds the carry-in to the partial sum.',
  'OR combines both carries for the final carry-out.',
  'Results propagate to the outputs.',
  'Sum and Carry-out are ready.',
];

function FullAdderView() {
  const [a, setA] = useState<Bit>(0);
  const [b, setB] = useState<Bit>(0);
  const [cin, setCin] = useState<Bit>(0);
  const flow = useFlowController(FA_FLOW);
  const result = fullAdder(a, b, cin);

  const narration =
    flow.mode !== 'instant' && flow.stepIndex >= 0
      ? FA_CALLOUTS[flow.stepIndex] ?? ''
      : 'A full adder adds two bits plus a carry-in, producing sum and carry-out.';

  return (
    <div className="page-content">
      <div className="circuit-area">
        <div className="controls-row">
          <div className="input-group">
            <BitToggle value={a} onChange={setA} label="A" />
            <BitToggle value={b} onChange={setB} label="B" />
            <BitToggle value={cin} onChange={setCin} label="Cin" />
          </div>
          <FlowControllerBar
            flow={flow}
            status={`A=${a}, B=${b}, Cin=${cin}, Sum=${result.sum}, Cout=${result.cout}`}
          />
        </div>

        <FlowNarration text={narration} />

        <SvgTooltipProvider>
          <svg viewBox="0 0 680 240" className="circuit-svg">
            <SignalDefs />

            <text x={30} y={55} className="svg-label">A</text>
            <text x={30} y={125} className="svg-label">B</text>
            <text x={30} y={195} className="svg-label">Cin</text>

            <Node id="A_node" cx={60} cy={50} on={a} label="A" highlighted={flow.isHighlighted('A_node')} />
            <Node id="B_node" cx={60} cy={120} on={b} label="B" highlighted={flow.isHighlighted('B_node')} />
            <Node id="Cin_node" cx={60} cy={190} on={cin} label="Cin" highlighted={flow.isHighlighted('Cin_node')} />

            <Wire id="A_wire" d="M 65 50 L 160 50 L 170 70" on={a} label="A" highlighted={flow.isHighlighted('A_wire')} />
            <Wire id="B_wire" d="M 65 120 L 160 120 L 170 90" on={b} label="B" highlighted={flow.isHighlighted('B_wire')} />

            <Block
              id="ha1_block"
              x={170}
              y={60}
              w={90}
              h={60}
              title="HA 1"
              active={flow.isHighlighted('ha1_block')}
              highlighted={flow.isHighlighted('ha1_block')}
            />

            <Wire id="ha1_sum" d="M 260 80 L 320 80" on={result.sum} label="P.Sum" highlighted={flow.isHighlighted('ha2_block')} />
            <Wire id="ha1_carry" d="M 260 100 L 300 100 L 300 175 L 420 175" on={(a & b) as Bit} label="C1" highlighted={flow.isHighlighted('or_block')} />

            <Wire id="Cin_wire" d="M 65 190 L 310 190 L 320 100" on={cin} label="Cin" highlighted={flow.isHighlighted('Cin_wire')} />

            <Block
              id="ha2_block"
              x={320}
              y={60}
              w={90}
              h={60}
              title="HA 2"
              active={flow.isHighlighted('ha2_block')}
              highlighted={flow.isHighlighted('ha2_block')}
            />

            <Wire id="ha2_carry" d="M 410 100 L 430 100 L 430 160 L 430 165" on={result.cout} label="C2" highlighted={flow.isHighlighted('or_block')} />

            <Block
              id="or_block"
              x={420}
              y={150}
              w={70}
              h={50}
              title="OR"
              active={flow.isHighlighted('or_block')}
              highlighted={flow.isHighlighted('or_block')}
            />

            <Wire id="sum_wire" d="M 410 80 L 580 80" on={result.sum} label="Sum" highlighted={flow.isHighlighted('sum_wire')} />
            <Wire id="cout_wire" d="M 490 175 L 580 175" on={result.cout} label="Cout" highlighted={flow.isHighlighted('cout_wire')} />

            <Node id="sum_node" cx={590} cy={80} on={result.sum} label="Sum" highlighted={flow.isHighlighted('sum_node')} />
            <Node id="cout_node" cx={590} cy={175} on={result.cout} label="Cout" highlighted={flow.isHighlighted('cout_node')} />

            <text x={610} y={85} className="svg-label">Sum = {result.sum}</text>
            <text x={610} y={180} className="svg-label">Cout = {result.cout}</text>
          </svg>
          <SvgTooltipLayer />
        </SvgTooltipProvider>

        <div className="output-display">
          <div className="output-card">
            <span className="output-label">Sum</span>
            <span className={`output-bit ${result.sum ? 'output-bit-on' : ''}`}>{result.sum}</span>
          </div>
          <div className="output-card">
            <span className="output-label">Cout</span>
            <span className={`output-bit ${result.cout ? 'output-bit-on' : ''}`}>{result.cout}</span>
          </div>
        </div>
      </div>

      <ExplanationPanel title="Full Adder" callout={narration}>
        <p>
          A full adder extends the half adder by accepting a <strong>carry-in</strong> (Cin).
          It chains two half adders with an OR block.
        </p>
        <ul>
          <li><strong>Sum</strong> = A XOR B XOR Cin</li>
          <li><strong>Cout</strong> = (A AND B) OR (partial_sum AND Cin)</li>
          <li>This is the building block for multi-bit addition</li>
        </ul>
      </ExplanationPanel>
    </div>
  );
}

/* ─── 4-bit Ripple Carry Adder ─── */

function RippleCarryView() {
  const [busA, setBusA] = useState<Bus4>([0, 0, 0, 0]);
  const [busB, setBusB] = useState<Bus4>([0, 0, 0, 0]);
  const result = rippleAdd4(busA, busB);

  const stages = useMemo(() => {
    const stageData: { sum: Bit; cout: Bit; cin: Bit }[] = [];
    for (let i = 0; i < 4; i++) {
      const cin = result.carries[i];
      const stage = fullAdder(busA[i], busB[i], cin);
      stageData.push({ sum: stage.sum, cout: stage.cout, cin });
    }
    return stageData;
  }, [busA, busB, result.carries]);

  const RIPPLE_FLOW = [
    ['A0_node', 'B0_node', 'A0_wire', 'B0_wire', 'C0_wire', 'C0_node', 'FA0_block'],
    ['S0_wire', 'S0_node', 'C1_wire', 'C1_node'],
    ['C1_wire', 'C1_node', 'FA1_block'],
    ['A1_node', 'B1_node', 'A1_wire', 'B1_wire', 'S1_wire', 'S1_node', 'FA1_block', 'C2_wire', 'C2_node'],
    ['C2_wire', 'C2_node', 'FA2_block'],
    ['A2_node', 'B2_node', 'A2_wire', 'B2_wire', 'S2_wire', 'S2_node', 'FA2_block', 'C3_wire', 'C3_node'],
    ['C3_wire', 'C3_node', 'FA3_block'],
    ['A3_node', 'B3_node', 'A3_wire', 'B3_wire', 'S3_wire', 'S3_node', 'FA3_block', 'C4_wire', 'C4_node'],
    ['S0_node', 'S1_node', 'S2_node', 'S3_node', 'C4_node', 'result_bus'],
  ];

  const flow = useFlowController(RIPPLE_FLOW, { highlightMode: 'accumulate' });

  const RIPPLE_CALLOUTS = [
    `Stage 0 inputs: A0=${busA[0]}, B0=${busB[0]}.`,
    `Sum0=${stages[0]?.sum}, Carry1=${stages[0]?.cout}.`,
    `Carry1=${stages[0]?.cout} propagates into bit 1.`,
    `Sum1=${stages[1]?.sum}, Carry2=${stages[1]?.cout}.`,
    `Carry2=${stages[1]?.cout} propagates into bit 2.`,
    `Sum2=${stages[2]?.sum}, Carry3=${stages[2]?.cout}.`,
    `Carry3=${stages[2]?.cout} propagates into bit 3.`,
    `Sum3=${stages[3]?.sum}, Carry4=${stages[3]?.cout}.`,
    `Outputs are stable: ${busToBinaryString(result.sum)} with carry ${result.carry}.`,
  ];

  const narration =
    flow.mode !== 'instant' && flow.stepIndex >= 0
      ? RIPPLE_CALLOUTS[flow.stepIndex] ?? ''
      : `${numberFromBus4(busA)} + ${numberFromBus4(busB)} = ${numberFromBus4(result.sum)}${result.carry ? ' + carry' : ''}`;

  return (
    <div className="page-content">
      <div className="circuit-area">
        <div className="controls-row">
          <Bus4Input value={busA} onChange={setBusA} label="A" />
          <Bus4Input value={busB} onChange={setBusB} label="B" />
          <FlowControllerBar
            flow={flow}
            status={`A=${busToBinaryString(busA)} (${numberFromBus4(busA)}), B=${busToBinaryString(busB)} (${numberFromBus4(busB)}), OUT=${busToBinaryString(result.sum)} (${numberFromBus4(result.sum)}), C=${result.carry}`}
          />
        </div>

        <FlowNarration text={narration} />

        <SvgTooltipProvider>
          <svg viewBox="0 0 760 320" className="circuit-svg">
            <SignalDefs />

            {[0, 1, 2, 3].map((i) => {
              const blockW = 90;
              const blockH = 70;
              const blockX = 110 + i * 150;
              const blockY = 120;
              const carryY = blockY + blockH / 2;
              const sumY = 250;
              const stage = stages[i];

              return (
                <g key={i}>
                  <text x={blockX + 20} y={62} textAnchor="middle" className="svg-label">A{i}</text>
                  <text x={blockX + 70} y={62} textAnchor="middle" className="svg-label">B{i}</text>

                  <Node id={`A${i}_node`} cx={blockX + 20} cy={70} on={busA[i]} label={`A[${i}]`} highlighted={flow.isHighlighted(`A${i}_node`)} r={4} />
                  <Node id={`B${i}_node`} cx={blockX + 70} cy={70} on={busB[i]} label={`B[${i}]`} highlighted={flow.isHighlighted(`B${i}_node`)} r={4} />

                  <Wire
                    id={`A${i}_wire`}
                    d={`M ${blockX + 20} 74 L ${blockX + 20} ${blockY}`}
                    on={busA[i]}
                    label={`A[${i}]`}
                    highlighted={flow.isHighlighted(`A${i}_wire`)}
                  />
                  <Wire
                    id={`B${i}_wire`}
                    d={`M ${blockX + 70} 74 L ${blockX + 70} ${blockY}`}
                    on={busB[i]}
                    label={`B[${i}]`}
                    highlighted={flow.isHighlighted(`B${i}_wire`)}
                  />

                  <Block
                    id={`FA${i}_block`}
                    x={blockX}
                    y={blockY}
                    w={blockW}
                    h={blockH}
                    title={`FA ${i}`}
                    subtitle={`${busA[i]}+${busB[i]}+${stage?.cin ?? 0}`}
                    active={flow.isHighlighted(`FA${i}_block`)}
                    highlighted={flow.isHighlighted(`FA${i}_block`)}
                  />

                  <Wire
                    id={`S${i}_wire`}
                    d={`M ${blockX + blockW / 2} ${blockY + blockH} L ${blockX + blockW / 2} ${sumY}`}
                    on={stage?.sum ?? 0}
                    label={`S[${i}]`}
                    highlighted={flow.isHighlighted(`S${i}_wire`)}
                  />
                  <Node
                    id={`S${i}_node`}
                    cx={blockX + blockW / 2}
                    cy={sumY}
                    on={stage?.sum ?? 0}
                    label={`Sum[${i}]`}
                    highlighted={flow.isHighlighted(`S${i}_node`)}
                    r={4}
                  />
                  <text x={blockX + blockW / 2} y={sumY + 18} textAnchor="middle" className="svg-label">S{i}={stage?.sum ?? 0}</text>

                  {i === 0 && (
                    <>
                      <text x={blockX - 35} y={carryY - 8} className="svg-label">Cin=0</text>
                      <Wire
                        id="C0_wire"
                        d={`M ${blockX - 40} ${carryY} L ${blockX} ${carryY}`}
                        on={0}
                        label="Cin"
                        highlighted={flow.isHighlighted('C0_wire')}
                      />
                      <Node id="C0_node" cx={blockX - 40} cy={carryY} on={0} label="Cin" highlighted={flow.isHighlighted('C0_node')} r={3} />
                    </>
                  )}

                  {i < 3 && (
                    <>
                      <Wire
                        id={`C${i + 1}_wire`}
                        d={`M ${blockX + blockW} ${carryY} L ${blockX + 150} ${carryY}`}
                        on={stage?.cout ?? 0}
                        label={`C${i + 1}`}
                        highlighted={flow.isHighlighted(`C${i + 1}_wire`)}
                      />
                      <Node
                        id={`C${i + 1}_node`}
                        cx={blockX + blockW + 20}
                        cy={carryY}
                        on={stage?.cout ?? 0}
                        label={`C${i + 1}`}
                        highlighted={flow.isHighlighted(`C${i + 1}_node`)}
                        r={3}
                      />
                    </>
                  )}

                  {i === 3 && (
                    <>
                      <Wire
                        id="C4_wire"
                        d={`M ${blockX + blockW} ${carryY} L ${blockX + blockW + 60} ${carryY}`}
                        on={stage?.cout ?? 0}
                        label="Cout"
                        highlighted={flow.isHighlighted('C4_wire')}
                      />
                      <Node
                        id="C4_node"
                        cx={blockX + blockW + 60}
                        cy={carryY}
                        on={stage?.cout ?? 0}
                        label="Cout"
                        highlighted={flow.isHighlighted('C4_node')}
                        r={4}
                      />
                      <text x={blockX + blockW + 60} y={carryY - 12} textAnchor="middle" className="svg-label">Cout</text>
                    </>
                  )}
                </g>
              );
            })}

            <g id="result_bus">
              <rect x={80} y={278} width={600} height={30} rx={10} fill="#f2efe9" stroke="#ddd4c4" />
              <text x={380} y={298} textAnchor="middle" className="svg-label">
                Result: {busToBinaryString(result.sum)} (carry {result.carry})
              </text>
            </g>
          </svg>
          <SvgTooltipLayer />
        </SvgTooltipProvider>

        <div className="output-display">
          <div className="output-card output-card-wide">
            <span className="output-label">A</span>
            <span className="output-binary">{busToBinaryString(busA)} = {numberFromBus4(busA)}</span>
          </div>
          <div className="output-card output-card-op">+</div>
          <div className="output-card output-card-wide">
            <span className="output-label">B</span>
            <span className="output-binary">{busToBinaryString(busB)} = {numberFromBus4(busB)}</span>
          </div>
          <div className="output-card output-card-op">=</div>
          <div className="output-card output-card-wide">
            <span className="output-label">Sum</span>
            <span className="output-binary">
              {result.carry ? '1' : '0'}{busToBinaryString(result.sum)} = {numberFromBus4(result.sum)}{result.carry ? ' +carry' : ''}
            </span>
          </div>
        </div>
      </div>

      <ExplanationPanel title="4-bit Ripple Carry Adder" callout={narration}>
        <p>
          A ripple carry adder chains four full adders. Each stage's carry-out
          feeds into the next stage's carry-in, like "carrying the one" in long addition.
        </p>
        <ul>
          <li>Stage 0 processes the least-significant bits first</li>
          <li>The carry <strong>ripples</strong> through each stage sequentially</li>
          <li>Final carry-out indicates overflow beyond 4 bits (result &gt; 15)</li>
          <li>Use Step/Run to watch the carry propagate stage by stage</li>
        </ul>
      </ExplanationPanel>
    </div>
  );
}
