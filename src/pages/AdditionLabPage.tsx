import { useState, useMemo } from 'react';
import { computeAddition, toBinaryString } from '../sim/addition';
import type { AdditionStep } from '../sim/addition';
import { ExplanationPanel } from '../components/ExplanationPanel';
import { FlowControllerBar } from '../components/flow/FlowControllerBar';
import { FlowNarration } from '../components/flow/FlowNarration';
import { useFlowController } from '../components/flow/useFlowController';
import type { Bit } from '../sim/types';

export function AdditionLabPage() {
  const [aStr, setAStr] = useState('5');
  const [bStr, setBStr] = useState('3');
  const [bitWidth, setBitWidth] = useState<4 | 8>(4);

  const max = (1 << bitWidth) - 1;
  const a = Math.max(0, Math.min(parseInt(aStr, 10) || 0, max));
  const b = Math.max(0, Math.min(parseInt(bStr, 10) || 0, max));

  const process = useMemo(() => computeAddition(a, b, bitWidth), [a, b, bitWidth]);

  // Flow: convert A, convert B, then each column, then final result
  const flowSeq: string[][] = useMemo(() => {
    const seq: string[][] = [
      ['convert_a'],
      ['convert_b'],
    ];
    for (let i = 0; i < bitWidth; i++) {
      seq.push([`col_${i}`]);
    }
    seq.push(['final']);
    return seq;
  }, [bitWidth]);

  const flow = useFlowController(flowSeq);

  const getCallout = () => {
    if (flow.mode === 'instant') {
      return `${a} + ${b} = ${process.result}${process.overflow ? ' (overflow!)' : ''}`;
    }
    const si = flow.stepIndex;
    if (si === 0) return `Converting ${a} to binary: ${toBinaryString(process.aBits)}`;
    if (si === 1) return `Converting ${b} to binary: ${toBinaryString(process.bBits)}`;
    const colIdx = si - 2;
    if (colIdx >= 0 && colIdx < bitWidth) {
      return process.steps[colIdx].explanation;
    }
    if (si === bitWidth + 2) {
      return `Result: ${toBinaryString(process.resultBits)} = ${process.result}${process.overflow ? ' + overflow carry' : ''}`;
    }
    return 'Enter two numbers and step through the addition process.';
  };

  // Which columns are "done" based on flow step
  const activeCol = flow.mode === 'instant'
    ? bitWidth // all done
    : Math.max(-1, flow.stepIndex - 2);

  const showConvertA = flow.isHighlighted('convert_a');
  const showConvertB = flow.isHighlighted('convert_b');
  const showFinal = flow.isHighlighted('final');

  return (
    <div className="page">
      <div className="page-header">
        <h1>Addition Lab</h1>
        <p className="page-subtitle">
          Type two numbers and watch the computer add them, bit by bit
        </p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          <div className="controls-row">
            <div className="addition-inputs">
              <div className="add-input-group">
                <label className="add-label">A</label>
                <input
                  type="number"
                  className="add-number-input"
                  value={aStr}
                  min={0}
                  max={max}
                  onChange={(e) => {
                    setAStr(e.target.value);
                    flow.reset();
                  }}
                />
              </div>
              <span className="add-op">+</span>
              <div className="add-input-group">
                <label className="add-label">B</label>
                <input
                  type="number"
                  className="add-number-input"
                  value={bStr}
                  min={0}
                  max={max}
                  onChange={(e) => {
                    setBStr(e.target.value);
                    flow.reset();
                  }}
                />
              </div>
              <span className="add-op">=</span>
              <span className="add-result">{process.result}{process.overflow ? '*' : ''}</span>
            </div>

            <div className="bitwidth-toggle">
              <label className="flow-label">Bit width</label>
              <div className="flow-mode-buttons">
                <button
                  className={`flow-btn ${bitWidth === 4 ? 'flow-btn-active' : ''}`}
                  onClick={() => { setBitWidth(4); flow.reset(); }}
                >4-bit</button>
                <button
                  className={`flow-btn ${bitWidth === 8 ? 'flow-btn-active' : ''}`}
                  onClick={() => { setBitWidth(8); flow.reset(); }}
                >8-bit</button>
              </div>
            </div>

            <FlowControllerBar
              flow={flow}
              status={`A=${toBinaryString(process.aBits)} (${a}), B=${toBinaryString(process.bBits)} (${b}), OUT=${toBinaryString(process.resultBits)} (${process.result})${process.overflow ? ', OVF=1' : ''}`}
            />
          </div>

          <FlowNarration text={getCallout()} />

          {/* Step 1 & 2: Decimal to Binary conversion */}
          {/* Step 1 & 2: Decimal to Binary conversion */}
          <div className="conversion-section">
            <ConversionCard
              label="A"
              decimal={a}
              bits={process.aBits}
              bitWidth={bitWidth}
              active={showConvertA}
            />
            <ConversionCard
              label="B"
              decimal={b}
              bits={process.bBits}
              bitWidth={bitWidth}
              active={showConvertB}
            />
          </div>

          {/* Column-by-column addition visualization */}
          <div className="addition-grid-wrapper">
            <svg
              viewBox={`0 0 ${bitWidth === 4 ? 480 : 740} 320`}
              className="circuit-svg addition-svg"
            >
              {/* Header: column labels (MSB left, LSB right) */}
              {Array.from({ length: bitWidth }, (_, i) => {
                const col = bitWidth - 1 - i; // display MSB on left
                const x = 80 + i * 80;
                const done = col <= activeCol;
                const current = col === activeCol;

                return (
                  <g key={col}>
                    {/* Column highlight */}
                    {current && flow.mode !== 'instant' && (
                      <rect
                        x={x - 30}
                        y={20}
                        width={60}
                        height={270}
                        rx={8}
                        fill="#dbeafe"
                        opacity={0.5}
                      />
                    )}

                    {/* Power of 2 label */}
                    <text x={x} y={38} textAnchor="middle" fontSize={9} fill="#94a3b8" fontFamily="'JetBrains Mono', monospace">
                      2^{col}
                    </text>
                    <text x={x} y={52} textAnchor="middle" fontSize={9} fill="#cbd5e1" fontFamily="'JetBrains Mono', monospace">
                      ({1 << col})
                    </text>

                    {/* Carry-in */}
                    {done && col <= activeCol && process.steps[col] && process.steps[col].carryIn === 1 && (
                      <text
                        x={x}
                        y={72}
                        textAnchor="middle"
                        fontSize={10}
                        fill="#f59e0b"
                        fontWeight={700}
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        1
                      </text>
                    )}

                    {/* A bit */}
                    <text
                      x={x}
                      y={100}
                      textAnchor="middle"
                      fontSize={20}
                      fontWeight={700}
                      fill={done ? '#0f172a' : '#cbd5e1'}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {process.aBits[col]}
                    </text>

                    {/* B bit */}
                    <text
                      x={x}
                      y={140}
                      textAnchor="middle"
                      fontSize={20}
                      fontWeight={700}
                      fill={done ? '#0f172a' : '#cbd5e1'}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {process.bBits[col]}
                    </text>

                    {/* Addition line is drawn below after the loop */}

                    {/* Sum bit */}
                    <text
                      x={x}
                      y={195}
                      textAnchor="middle"
                      fontSize={22}
                      fontWeight={800}
                      fill={done ? '#0ea5e9' : '#e2e8f0'}
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {done ? process.resultBits[col] : '?'}
                    </text>

                    {/* Carry-out arrow */}
                    {done && process.steps[col] && process.steps[col].carryOut === 1 && (
                      <g>
                        <path
                          d={`M ${x - 5} 210 Q ${x - 35} 230 ${x - 35} 250 Q ${x - 35} 270 ${x - 60} 270`}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth={1.5}
                          strokeDasharray="4 2"
                          markerEnd="url(#carryArrow)"
                        />
                        <text
                          x={x - 20}
                          y={245}
                          fontSize={8}
                          fill="#f59e0b"
                          fontFamily="'JetBrains Mono', monospace"
                        >
                          carry
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Defs */}
              <defs>
                <marker id="carryArrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M 0 0 L 6 3 L 0 6 Z" fill="#f59e0b" />
                </marker>
              </defs>

              {/* Row labels */}
              <text x={20} y={72} fontSize={9} fill="#f59e0b" fontFamily="'JetBrains Mono', monospace">carry</text>
              <text x={20} y={100} fontSize={14} fontWeight={600} fill="#64748b" fontFamily="var(--font)">A</text>
              <text x={20} y={140} fontSize={14} fontWeight={600} fill="#64748b" fontFamily="var(--font)">B</text>

              {/* Plus sign */}
              <text x={40} y={140} fontSize={16} fontWeight={700} fill="#94a3b8">+</text>

              {/* Addition line */}
              <line
                x1={50}
                y1={155}
                x2={70 + bitWidth * 80}
                y2={155}
                stroke="#334155"
                strokeWidth={2}
              />

              {/* Overflow carry */}
              {showFinal && process.overflow && (
                <g>
                  <rect
                    x={30}
                    y={178}
                    width={35}
                    height={24}
                    rx={4}
                    fill="#fef2f2"
                    stroke="#fca5a5"
                    strokeWidth={1}
                  />
                  <text
                    x={47}
                    y={195}
                    textAnchor="middle"
                    fontSize={14}
                    fontWeight={800}
                    fill="#ef4444"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    1
                  </text>
                  <text
                    x={47}
                    y={215}
                    textAnchor="middle"
                    fontSize={8}
                    fill="#ef4444"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    overflow
                  </text>
                </g>
              )}

              {/* Decimal result at bottom */}
              {(showFinal || flow.mode === 'instant') && (
                <g>
                  <line
                    x1={50}
                    y1={260}
                    x2={70 + bitWidth * 80}
                    y2={260}
                    stroke="#e2e8f0"
                    strokeWidth={1}
                  />
                  <text
                    x={(50 + 70 + bitWidth * 80) / 2}
                    y={290}
                    textAnchor="middle"
                    fontSize={14}
                    fill="#64748b"
                    fontFamily="var(--font)"
                  >
                    {process.overflow ? '1' : ''}{toBinaryString(process.resultBits)} in decimal ={' '}
                  </text>
                  <text
                    x={(50 + 70 + bitWidth * 80) / 2 + 120}
                    y={290}
                    textAnchor="middle"
                    fontSize={18}
                    fontWeight={800}
                    fill="#0ea5e9"
                    fontFamily="'JetBrains Mono', monospace"
                  >
                    {process.result + (process.overflow ? (1 << bitWidth) : 0)}
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Step narration */}
          {flow.mode !== 'instant' && flow.stepIndex >= 2 && flow.stepIndex < bitWidth + 2 && (
            <div className="step-narration">
              <StepDetail step={process.steps[flow.stepIndex - 2]} bitWidth={bitWidth} />
            </div>
          )}
        </div>

        <ExplanationPanel title="How Binary Addition Works" callout={getCallout()}>
          <p>
            Computers add numbers the same way you learned in school — column by
            column, right to left — except they use <strong>base 2</strong> instead
            of base 10.
          </p>
          <ul>
            <li>Each column holds a <strong>power of 2</strong> (1, 2, 4, 8...)</li>
            <li><code>0 + 0 = 0</code></li>
            <li><code>0 + 1 = 1</code></li>
            <li><code>1 + 1 = 10</code> (write 0, carry 1 — just like 5+5=10 in decimal)</li>
            <li><code>1 + 1 + 1 = 11</code> (write 1, carry 1)</li>
          </ul>
          <p>
            The <strong className="text-amber">carry</strong> ripples from right to
            left through each column — this is exactly what a{' '}
            <strong>ripple carry adder</strong> does in hardware with logic gates.
          </p>
          {bitWidth === 4 && (
            <p>
              With 4 bits, the largest number is <code>1111</code> = 15. If the
              result exceeds 15, you get <strong>overflow</strong> — the carry
              spills out past the highest bit.
            </p>
          )}
          {bitWidth === 8 && (
            <p>
              With 8 bits, values go up to <code>11111111</code> = 255. Overflow
              occurs when the sum exceeds 255.
            </p>
          )}
        </ExplanationPanel>
      </div>
    </div>
  );
}

/* ─── Subcomponents ─── */

function ConversionCard({
  label,
  decimal,
  bits,
  bitWidth,
  active,
}: {
  label: string;
  decimal: number;
  bits: Bit[];
  bitWidth: number;
  active: boolean;
}) {
  return (
    <div className={`conversion-card ${active ? 'conversion-card-active' : ''}`}>
      <div className="conv-decimal">
        <span className="conv-label">{label}</span>
        <span className="conv-value">{decimal}</span>
      </div>
      <div className="conv-arrow">&rarr;</div>
      <div className="conv-binary">
        {[...bits].reverse().map((bit, i) => (
          <span
            key={i}
            className={`conv-bit ${bit === 1 ? 'conv-bit-on' : ''}`}
          >
            {bit}
          </span>
        ))}
      </div>
      <div className="conv-powers">
        {[...bits].reverse().map((bit, i) => {
          const power = bitWidth - 1 - i;
          return (
            <span key={i} className="conv-power">
              {bit === 1 ? (1 << power) : ''}
            </span>
          );
        })}
      </div>
      {active && (
        <div className="conv-breakdown">
          {bits
            .map((bit, i) => (bit === 1 ? `${1 << i}` : null))
            .filter(Boolean)
            .join(' + ')}{' '}
          = {decimal}
        </div>
      )}
    </div>
  );
}

function StepDetail({ step, bitWidth }: { step: AdditionStep; bitWidth: number }) {
  const { aBit, bBit, carryIn, sumBit, carryOut, column } = step;
  const total = aBit + bBit + carryIn;
  return (
    <div className="step-detail">
      <div className="step-equation">
        <span className="step-bit">{aBit}</span>
        <span className="step-sym">+</span>
        <span className="step-bit">{bBit}</span>
        {carryIn === 1 && (
          <>
            <span className="step-sym">+</span>
            <span className="step-bit step-bit-carry">1</span>
            <span className="step-carry-label">(carry)</span>
          </>
        )}
        <span className="step-sym">=</span>
        <span className="step-bit step-bit-result">{total}</span>
      </div>
      <div className="step-write">
        Write <strong>{sumBit}</strong> in the 2^{column} column
        {carryOut === 1 && (
          <span className="step-carry-note">
            , carry <strong>1</strong> to 2^{column + 1}
            {column + 1 >= bitWidth && ' (overflow!)'}
          </span>
        )}
      </div>
    </div>
  );
}
