import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PIPELINE_EXAMPLES,
  PIPELINE_STAGES,
  buildFlowSequence,
  getStageForStep,
} from '../sim/python-pipeline';
import type {
  PipelineExample,
  PipelineFlowStep,
  StageId,
  Token,
  ASTNode,
  BytecodeInstruction,
  VMStackFrame,
  RuntimeStep,
  HardwareStep,
} from '../sim/python-pipeline';
import { ExplanationPanel } from '../components/ExplanationPanel';
import { FlowControllerBar } from '../components/flow/FlowControllerBar';
import { FlowNarration } from '../components/flow/FlowNarration';
import { useFlowController } from '../components/flow/useFlowController';

// ─── Stage Indicator (7-step bar) ───

function StageIndicator({ activeStage, mode }: { activeStage: StageId; mode: string }) {
  const activeIdx = PIPELINE_STAGES.findIndex((s) => s.id === activeStage);

  return (
    <div className="phase-indicator">
      {PIPELINE_STAGES.map((stage, i) => {
        let cls = 'phase-step';
        if (mode === 'instant') {
          cls += ' phase-step-done';
        } else if (i === activeIdx) {
          cls += ' phase-step-active';
        } else if (i < activeIdx) {
          cls += ' phase-step-done';
        }
        return (
          <div key={stage.id} className={cls}>
            {stage.label}
          </div>
        );
      })}
    </div>
  );
}

// ─── Pipeline Overview SVG ───

function PipelineOverview({ activeStage, mode }: { activeStage: StageId; mode: string }) {
  const blockW = 100;
  const blockH = 36;
  const gap = 18;
  const startX = 10;
  const y = 22;
  const activeIdx = PIPELINE_STAGES.findIndex((s) => s.id === activeStage);

  return (
    <svg viewBox="0 0 900 80" className="pipeline-overview-svg">
      {PIPELINE_STAGES.map((stage, i) => {
        const x = startX + i * (blockW + gap);
        const isActive = mode === 'instant' || i <= activeIdx;
        const isCurrent = mode !== 'instant' && i === activeIdx;

        return (
          <g key={stage.id}>
            {/* Wire from previous block */}
            {i > 0 && (
              <line
                x1={x - gap + 2}
                y1={y + blockH / 2}
                x2={x - 2}
                y2={y + blockH / 2}
                stroke={isActive ? 'var(--accent)' : 'var(--off)'}
                strokeWidth={isActive ? 2 : 1.5}
              />
            )}
            <rect
              x={x}
              y={y}
              width={blockW}
              height={blockH}
              rx={6}
              fill={isCurrent ? 'var(--accent-bg)' : isActive ? '#f0fdf4' : '#fdfcf9'}
              stroke={isCurrent ? 'var(--accent-strong)' : isActive ? '#86efac' : 'var(--border)'}
              strokeWidth={isCurrent ? 2 : 1.2}
            />
            <text
              x={x + blockW / 2}
              y={y + blockH / 2 + 4}
              textAnchor="middle"
              fontSize={9}
              fontWeight={isCurrent ? 700 : 500}
              fontFamily="var(--font)"
              fill={isCurrent ? 'var(--accent-strong)' : isActive ? 'var(--success)' : 'var(--text-dim)'}
            >
              {stage.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ─── Source Stage ───

function SourceStage({ example }: { example: PipelineExample }) {
  return (
    <div className="journey-stage-detail">
      <pre className="code-display">{example.source}</pre>
    </div>
  );
}

// ─── Tokenizer Stage ───

function getTokenSyntaxClass(type: Token['type']): string {
  switch (type) {
    case 'NAME': return 'code-syntax-name';
    case 'STRING': return 'code-syntax-string';
    case 'NUMBER': return 'code-syntax-number';
    case 'OP': return 'code-syntax-op';
    case 'KEYWORD': return 'code-syntax-keyword';
    default: return '';
  }
}

function TokenizerStage({
  example,
  activeId,
  doneIds,
}: {
  example: PipelineExample;
  activeId: string | null;
  doneIds: Set<string>;
}) {
  // Build highlighted source
  const source = example.source;
  const activeToken = example.tokens.find((t) => t.id === activeId);
  const chars = source.split('');

  return (
    <div className="journey-stage-detail">
      <div className="journey-two-col">
        <div>
          <pre className="code-display">
            {chars.map((ch, i) => {
              const isHighlighted = activeToken && i >= activeToken.start && i < activeToken.end;
              if (isHighlighted) {
                return (
                  <span key={i} className={`code-char-highlight ${getTokenSyntaxClass(activeToken.type)}`}>
                    {ch}
                  </span>
                );
              }
              return <span key={i}>{ch}</span>;
            })}
          </pre>
        </div>

        <div>
          <table className="token-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Value</th>
                <th>Pos</th>
              </tr>
            </thead>
            <tbody>
              {example.tokens.map((tok) => {
                const isActive = tok.id === activeId;
                const isDone = doneIds.has(tok.id);
                let cls = '';
                if (isActive) cls = 'token-row-active';
                else if (isDone) cls = 'token-row-done';
                return (
                  <tr key={tok.id} className={cls}>
                    <td>
                      <span className={`token-tag token-tag-${tok.type}`}>{tok.type}</span>
                    </td>
                    <td>{tok.value || '\u2014'}</td>
                    <td>{tok.start}\u2013{tok.end}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Parser/AST Stage ───

function flattenAST(node: ASTNode): ASTNode[] {
  const result: ASTNode[] = [node];
  for (const child of node.children) {
    result.push(...flattenAST(child));
  }
  return result;
}

function ParserStage({
  example,
  activeId,
  doneIds,
}: {
  example: PipelineExample;
  activeId: string | null;
  doneIds: Set<string>;
}) {
  const allNodes = useMemo(() => flattenAST(example.ast), [example]);

  function renderNode(node: ASTNode): JSX.Element | null {
    if (node.x === undefined || node.y === undefined) return null;
    const isActive = node.id === activeId;
    const isDone = doneIds.has(node.id);
    const isVisible = isActive || isDone;

    return (
      <g key={node.id}>
        {/* Lines to children */}
        {node.children.map((child) =>
          child.x !== undefined && child.y !== undefined ? (
            <line
              key={`${node.id}-${child.id}`}
              x1={node.x!}
              y1={node.y! + 16}
              x2={child.x}
              y2={child.y - 4}
              stroke={
                (doneIds.has(child.id) || child.id === activeId)
                  ? 'var(--accent)'
                  : 'var(--off)'
              }
              strokeWidth={1.5}
            />
          ) : null
        )}
        {/* Node */}
        <rect
          x={node.x - 60}
          y={node.y - 12}
          width={120}
          height={28}
          rx={6}
          fill={isActive ? 'var(--accent-bg)' : isDone ? '#f0fdf4' : '#fdfcf9'}
          stroke={isActive ? 'var(--accent-strong)' : isDone ? '#86efac' : 'var(--border)'}
          strokeWidth={isActive ? 2 : 1}
          opacity={isVisible ? 1 : 0.35}
        />
        <text
          x={node.x}
          y={node.y + 4}
          textAnchor="middle"
          fontSize={10}
          fontWeight={isActive ? 700 : 500}
          fontFamily="var(--mono)"
          fill={isActive ? 'var(--accent-strong)' : isDone ? 'var(--success)' : 'var(--text-dim)'}
          opacity={isVisible ? 1 : 0.35}
        >
          {node.label}
        </text>
        {/* Recurse */}
        {node.children.map((child) => renderNode(child))}
      </g>
    );
  }

  return (
    <div className="journey-stage-detail">
      <svg viewBox="0 0 600 280" className="ast-svg">
        {renderNode(example.ast)}
      </svg>
    </div>
  );
}

// ─── Bytecode Stage ───

function BytecodeStage({
  example,
  activeId,
  doneIds,
}: {
  example: PipelineExample;
  activeId: string | null;
  doneIds: Set<string>;
}) {
  return (
    <div className="journey-stage-detail">
      <table className="bytecode-table">
        <thead>
          <tr>
            <th>Offset</th>
            <th>Opcode</th>
            <th>Arg</th>
          </tr>
        </thead>
        <tbody>
          {example.bytecode.map((bc) => {
            const isActive = bc.id === activeId;
            const isDone = doneIds.has(bc.id);
            let cls = '';
            if (isActive) cls = 'bytecode-row-active';
            else if (isDone) cls = 'bytecode-row-done';
            return (
              <tr key={bc.id} className={cls}>
                <td>{bc.offset}</td>
                <td>{bc.opcode}</td>
                <td>{bc.arg || '\u2014'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── VM Stage ───

function getStackItemClass(value: string): string {
  if (value.startsWith('<fn')) return 'stack-item stack-item-fn';
  if (value === 'NULL') return 'stack-item stack-item-null';
  if (value === 'None') return 'stack-item stack-item-none';
  if (value.startsWith("'") || value === 'Hello World' || value === 'yes') return 'stack-item stack-item-str';
  if (/^\d+$/.test(value)) return 'stack-item stack-item-num';
  return 'stack-item stack-item-str';
}

function VMStage({
  example,
  activeId,
  doneIds,
}: {
  example: PipelineExample;
  activeId: string | null;
  doneIds: Set<string>;
}) {
  const activeFrame = example.vmTrace.find((f) => f.id === activeId);
  const currentStack = activeFrame?.stack ?? [];

  return (
    <div className="journey-stage-detail">
      <div className="journey-two-col">
        <div>
          <table className="bytecode-table">
            <thead>
              <tr>
                <th>PC</th>
                <th>Instruction</th>
              </tr>
            </thead>
            <tbody>
              {example.vmTrace.map((frame) => {
                const isActive = frame.id === activeId;
                const isDone = doneIds.has(frame.id);
                let cls = '';
                if (isActive) cls = 'bytecode-row-active';
                else if (isDone) cls = 'bytecode-row-done';
                return (
                  <tr key={frame.id} className={cls}>
                    <td>{frame.pc}</td>
                    <td>{frame.stepDescription}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)', marginBottom: '0.4rem' }}>
            Stack {currentStack.length > 0 ? `(${currentStack.length})` : '(empty)'}
          </div>
          <div className="stack-viz">
            {currentStack.length === 0 && (
              <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textAlign: 'center', padding: '1rem' }}>
                (empty)
              </div>
            )}
            {currentStack.map((val, i) => (
              <div key={`${i}-${val}`} className={getStackItemClass(val)}>
                {val}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Runtime Stage ───

function RuntimeStage({
  example,
  activeId,
  doneIds,
}: {
  example: PipelineExample;
  activeId: string | null;
  doneIds: Set<string>;
}) {
  return (
    <div className="journey-stage-detail">
      <div className="runtime-cards">
        {example.runtime.map((rt) => {
          const isActive = rt.id === activeId;
          const isDone = doneIds.has(rt.id);
          let cls = 'runtime-card';
          if (isActive) cls += ' runtime-card-active';
          else if (isDone) cls += ' runtime-card-done';
          return (
            <div key={rt.id} className={cls}>
              <span className={`runtime-layer-badge runtime-layer-${rt.layer}`}>{rt.layer}</span>
              <div>
                <div className="runtime-card-label">{rt.label}</div>
                <div className="runtime-card-desc">{rt.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Hardware Stage ───

function HardwareStage({
  example,
  activeId,
  doneIds,
}: {
  example: PipelineExample;
  activeId: string | null;
  doneIds: Set<string>;
}) {
  const navigate = useNavigate();

  return (
    <div className="journey-stage-detail">
      <div className="crosslink-cards">
        {example.hardware.map((hw) => {
          const isActive = hw.id === activeId;
          const isDone = doneIds.has(hw.id);
          let cls = 'crosslink-card';
          if (isActive) cls += ' crosslink-card-active';
          else if (isDone) cls += ' crosslink-card-done';
          return (
            <div
              key={hw.id}
              className={cls}
              onClick={() => hw.linkTo && navigate(hw.linkTo)}
              role={hw.linkTo ? 'button' : undefined}
              tabIndex={hw.linkTo ? 0 : undefined}
              onKeyDown={(e) => {
                if (hw.linkTo && (e.key === 'Enter' || e.key === ' ')) navigate(hw.linkTo);
              }}
            >
              <div className="crosslink-card-label">{hw.label}</div>
              <div className="crosslink-card-desc">{hw.description}</div>
              {hw.linkTo && (
                <div className="crosslink-card-link">Explore {hw.linkTo} &rarr;</div>
              )}
            </div>
          );
        })}
      </div>
      {(activeId === example.hardware[example.hardware.length - 1]?.id ||
        doneIds.has(example.hardware[example.hardware.length - 1]?.id)) && (
        <div className="journey-result">
          {example.name.includes('print')
            ? `"${example.source.includes('Hello') ? 'Hello World' : 'yes'}" appears on your screen!`
            : 'Operation complete — all handled in user space, no visible output.'}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ───

export function CodeJourneyPage() {
  const [exampleIdx, setExampleIdx] = useState(0);
  const example = PIPELINE_EXAMPLES[exampleIdx];

  const flowSteps = useMemo(() => buildFlowSequence(example), [example]);

  const flowSequence = useMemo(
    () => flowSteps.map((s) => s.elementIds),
    [flowSteps]
  );

  const flow = useFlowController(flowSequence, {
    baseIntervalMs: 800,
    highlightMode: 'focus',
  });

  const currentStepIdx = flow.mode === 'instant' ? flowSteps.length - 1 : flow.stepIndex;
  const activeStage = currentStepIdx >= 0
    ? getStageForStep(flowSteps, currentStepIdx)
    : 'source';

  const narration = flow.mode !== 'instant' && currentStepIdx >= 0
    ? flowSteps[currentStepIdx]?.narration ?? ''
    : `Full pipeline for "${example.name}" \u2014 ${flowSteps.length} steps across 7 stages`;

  // Active element ID for the current step
  const activeElementId = currentStepIdx >= 0
    ? flowSteps[currentStepIdx]?.elementIds[0] ?? null
    : null;

  // Collect done IDs (all previous steps' element IDs)
  const doneIds = useMemo(() => {
    const ids = new Set<string>();
    if (flow.mode === 'instant') {
      for (const step of flowSteps) {
        for (const id of step.elementIds) ids.add(id);
      }
    } else if (currentStepIdx > 0) {
      for (let i = 0; i < currentStepIdx; i++) {
        for (const id of flowSteps[i].elementIds) ids.add(id);
      }
    }
    return ids;
  }, [flowSteps, currentStepIdx, flow.mode]);

  const handleExampleChange = (idx: number) => {
    setExampleIdx(idx);
    flow.reset();
  };

  const stageLabel = PIPELINE_STAGES.find((s) => s.id === activeStage)?.label ?? '';

  return (
    <div className="page">
      <div className="page-header">
        <h1>Code Journey</h1>
        <p className="page-subtitle">
          From Python source code to hardware — trace every transformation
        </p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          <div className="program-selector">
            {PIPELINE_EXAMPLES.map((ex, i) => (
              <button
                key={i}
                className={`program-btn ${i === exampleIdx ? 'program-btn-active' : ''}`}
                onClick={() => handleExampleChange(i)}
              >
                {ex.name}
              </button>
            ))}
          </div>

          <div className="controls-row">
            <FlowControllerBar
              flow={flow}
              status={`Stage: ${stageLabel} | Step ${currentStepIdx >= 0 ? currentStepIdx + 1 : '-'}/${flowSteps.length}`}
            />
          </div>

          <FlowNarration text={narration} />

          <StageIndicator activeStage={activeStage} mode={flow.mode} />

          <PipelineOverview activeStage={activeStage} mode={flow.mode} />

          {/* Stage detail area */}
          {activeStage === 'source' && (
            <SourceStage example={example} />
          )}
          {activeStage === 'tokenizer' && (
            <TokenizerStage
              example={example}
              activeId={activeElementId}
              doneIds={doneIds}
            />
          )}
          {activeStage === 'parser' && (
            <ParserStage
              example={example}
              activeId={activeElementId}
              doneIds={doneIds}
            />
          )}
          {activeStage === 'bytecode' && (
            <BytecodeStage
              example={example}
              activeId={activeElementId}
              doneIds={doneIds}
            />
          )}
          {activeStage === 'vm' && (
            <VMStage
              example={example}
              activeId={activeElementId}
              doneIds={doneIds}
            />
          )}
          {activeStage === 'runtime' && (
            <RuntimeStage
              example={example}
              activeId={activeElementId}
              doneIds={doneIds}
            />
          )}
          {activeStage === 'hardware' && (
            <HardwareStage
              example={example}
              activeId={activeElementId}
              doneIds={doneIds}
            />
          )}
        </div>

        <ExplanationPanel
          title="From Source to Silicon"
          callout={`"${example.name}" goes through 7 transformation stages before anything happens on screen.`}
        >
          <p>
            Every line of Python you write goes through a remarkable journey before
            the hardware executes it:
          </p>
          <ul>
            <li>
              <strong>Tokenizer</strong> — Breaks source text into tokens (names, operators,
              strings, etc.), just like how you read words in a sentence.
            </li>
            <li>
              <strong>Parser</strong> — Builds an Abstract Syntax Tree (AST) that represents
              the structure of your code, like a sentence diagram.
            </li>
            <li>
              <strong>Compiler</strong> — Walks the AST and emits bytecode instructions.
              Smart compilers optimize here (e.g., <code>2 + 3</code> becomes just <code>5</code>).
            </li>
            <li>
              <strong>VM</strong> — The Python Virtual Machine executes bytecodes using a
              stack. It pushes, pops, and calls functions step by step.
            </li>
            <li>
              <strong>Runtime / OS</strong> — For I/O, the VM calls into C code and then
              the operating system via syscalls.
            </li>
            <li>
              <strong>Hardware</strong> — The CPU's fetch-decode-execute cycle runs the OS
              code, the ALU does the math, and data flows to devices.
            </li>
          </ul>
          <p>
            The key insight: <strong>your high-level code gets transformed multiple times</strong>,
            each layer adding less abstraction, until it's just electrical signals in silicon.
          </p>
        </ExplanationPanel>
      </div>
    </div>
  );
}
