import { useState } from 'react';
import type { Bit } from '../sim/types';
import { BitToggle } from '../components/BitToggle';
import { ExplanationPanel } from '../components/ExplanationPanel';

type ZoomLevel = 'chip' | 'core' | 'alu' | 'gates' | 'transistor';

const ZOOM_LEVELS: { key: ZoomLevel; label: string; scale: string }[] = [
  { key: 'chip', label: 'Full Chip', scale: '~15 billion transistors' },
  { key: 'core', label: 'Single Core', scale: '~hundreds of millions' },
  { key: 'alu', label: 'ALU Unit', scale: '~tens of thousands of gates' },
  { key: 'gates', label: 'Logic Gates', scale: '~a handful of transistors each' },
  { key: 'transistor', label: 'Transistor', scale: 'the fundamental switch' },
];

const CHIPS = [
  { name: 'Apple M4 Pro', transistors: '28 billion', cores: '12 CPU + 16 GPU', node: '3 nm', year: 2024 },
  { name: 'NVIDIA H100', transistors: '80 billion', cores: '16,896 CUDA', node: '4 nm', year: 2022 },
  { name: 'AMD EPYC 9654', transistors: '13.1 billion', cores: '96 CPU', node: '5 nm', year: 2022 },
  { name: 'Apple M2 Ultra', transistors: '134 billion', cores: '24 CPU + 76 GPU', node: '5 nm', year: 2023 },
  { name: 'Intel 4004 (1971)', transistors: '2,300', cores: '1', node: '10 \u00b5m', year: 1971 },
];

export function ChipAnatomyPage() {
  const [zoom, setZoom] = useState<ZoomLevel>('chip');

  const currentIdx = ZOOM_LEVELS.findIndex((z) => z.key === zoom);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Inside a Chip</h1>
        <p className="page-subtitle">
          Zoom from a complete processor die down to individual transistors
        </p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          {/* Zoom navigation */}
          <div className="zoom-nav">
            {ZOOM_LEVELS.map((level, i) => (
              <button
                key={level.key}
                className={`zoom-btn ${zoom === level.key ? 'zoom-btn-active' : ''} ${i <= currentIdx ? 'zoom-btn-visited' : ''}`}
                onClick={() => setZoom(level.key)}
              >
                <span className="zoom-btn-num">{i + 1}</span>
                <div className="zoom-btn-text">
                  <span className="zoom-btn-label">{level.label}</span>
                  <span className="zoom-btn-scale">{level.scale}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Breadcrumb */}
          <div className="zoom-breadcrumb">
            {ZOOM_LEVELS.slice(0, currentIdx + 1).map((level, i) => (
              <span key={level.key}>
                {i > 0 && <span className="bc-sep"> &rsaquo; </span>}
                <button className="bc-link" onClick={() => setZoom(level.key)}>
                  {level.label}
                </button>
              </span>
            ))}
          </div>

          {/* Zoom visualization */}
          <div className="zoom-viz" key={zoom}>
            {zoom === 'chip' && <ChipView onZoom={setZoom} />}
            {zoom === 'core' && <CoreView onZoom={setZoom} />}
            {zoom === 'alu' && <ALUView onZoom={setZoom} />}
            {zoom === 'gates' && <GatesView onZoom={setZoom} />}
            {zoom === 'transistor' && <TransistorView />}
          </div>

          {/* Modern chip stats */}
          <div className="chip-stats">
            <h3 className="stats-title">Modern Processor Scale</h3>
            <div className="stats-grid">
              {CHIPS.map((chip) => (
                <div key={chip.name} className="stat-card">
                  <div className="stat-name">{chip.name}</div>
                  <div className="stat-row">
                    <span className="stat-label">Transistors</span>
                    <span className="stat-value">{chip.transistors}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Cores</span>
                    <span className="stat-value">{chip.cores}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Process</span>
                    <span className="stat-value">{chip.node}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <ExplanationPanel
          title={ZOOM_LEVELS[currentIdx].label}
          callout={`You're viewing: ${ZOOM_LEVELS[currentIdx].label} — ${ZOOM_LEVELS[currentIdx].scale}`}
        >
          {zoom === 'chip' && (
            <>
              <p>
                A modern processor die packs <strong>billions of transistors</strong> into
                an area smaller than a postage stamp. The die is divided into major functional blocks.
              </p>
              <ul>
                <li><strong>CPU Cores</strong> — handle sequential, complex tasks</li>
                <li><strong>GPU Cores</strong> — handle massively parallel simple math</li>
                <li><strong>Cache (L1/L2/L3)</strong> — ultra-fast on-chip memory</li>
                <li><strong>Memory Controller</strong> — bridges the chip to external RAM</li>
                <li><strong>I/O</strong> — connects to the rest of the system</li>
              </ul>
            </>
          )}
          {zoom === 'core' && (
            <>
              <p>
                Each CPU core is a complete processing engine. It contains the units
                needed to fetch, decode, and execute instructions.
              </p>
              <ul>
                <li><strong>Fetch/Decode</strong> — reads instructions from memory</li>
                <li><strong>ALU(s)</strong> — performs arithmetic and logic</li>
                <li><strong>FPU</strong> — floating-point math for decimals</li>
                <li><strong>Branch Predictor</strong> — guesses which instruction comes next</li>
                <li><strong>L1 Cache</strong> — tiny but fastest memory, per-core</li>
              </ul>
            </>
          )}
          {zoom === 'alu' && (
            <>
              <p>
                The ALU you built on the previous page is a simplified version of what
                sits inside every core. Real ALUs are <strong>64-bit wide</strong> and
                can perform many operations per clock cycle.
              </p>
              <ul>
                <li>A 64-bit adder uses <strong>64 full adders</strong> (though real chips use faster carry-lookahead)</li>
                <li>Each full adder is built from ~5 logic gates</li>
                <li>Each logic gate is built from ~2–6 transistors</li>
                <li>Total: a single 64-bit adder needs ~600–1,000 transistors</li>
              </ul>
            </>
          )}
          {zoom === 'gates' && (
            <>
              <p>
                Logic gates are the building blocks you explored in the Gates page.
                Each gate is constructed from a small number of <strong>transistors</strong>.
              </p>
              <ul>
                <li><strong>NOT</strong> — 2 transistors (1 PMOS + 1 NMOS)</li>
                <li><strong>NAND</strong> — 4 transistors (the universal gate)</li>
                <li><strong>AND</strong> — 6 transistors (NAND + NOT)</li>
                <li><strong>XOR</strong> — 8–12 transistors</li>
              </ul>
              <p>
                In CMOS technology, all gates are built from combinations of
                NAND and NOT — making NAND the "universal gate."
              </p>
            </>
          )}
          {zoom === 'transistor' && (
            <>
              <p>
                The transistor is a <strong>tiny electronic switch</strong>. It's the
                most fundamental building block of all digital electronics.
              </p>
              <ul>
                <li>A voltage on the <strong>Gate</strong> controls current flow between <strong>Source</strong> and <strong>Drain</strong></li>
                <li>Gate ON → current flows → logic <code>1</code></li>
                <li>Gate OFF → no current → logic <code>0</code></li>
                <li>Modern transistors are ~3 nanometers — <strong>20 atoms wide</strong></li>
                <li>Your fingernail width could hold ~5 million transistors side by side</li>
              </ul>
            </>
          )}
        </ExplanationPanel>
      </div>
    </div>
  );
}

/* ─── Zoom Level Views ─── */

function ChipView({ onZoom }: { onZoom: (z: ZoomLevel) => void }) {
  return (
    <svg viewBox="0 0 700 440" className="circuit-svg chip-svg">
      {/* Die outline */}
      <rect x={40} y={20} width={620} height={400} rx={8} fill="#f8fafc" stroke="#334155" strokeWidth={2} />

      {/* Package pins */}
      {Array.from({ length: 12 }, (_, i) => (
        <g key={`pin-t-${i}`}>
          <line x1={90 + i * 48} y1={4} x2={90 + i * 48} y2={20} stroke="#94a3b8" strokeWidth={2} />
        </g>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <g key={`pin-b-${i}`}>
          <line x1={90 + i * 48} y1={420} x2={90 + i * 48} y2={436} stroke="#94a3b8" strokeWidth={2} />
        </g>
      ))}

      {/* CPU Cores (4 big blocks) */}
      {[0, 1, 2, 3].map((i) => {
        const row = Math.floor(i / 2);
        const col = i % 2;
        const x = 60 + col * 160;
        const y = 40 + row * 130;
        return (
          <g key={`core-${i}`}
            className="chip-block chip-block-clickable"
            onClick={() => onZoom('core')}
          >
            <rect x={x} y={y} width={140} height={110} rx={6} fill="#dbeafe" stroke="#3b82f6" strokeWidth={1.5} />
            <text x={x + 70} y={y + 50} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e40af">
              Core {i}
            </text>
            <text x={x + 70} y={y + 70} textAnchor="middle" fontSize={9} fill="#3b82f6">
              ALU + FPU + Cache
            </text>
            <text x={x + 70} y={y + 90} textAnchor="middle" fontSize={8} fill="#60a5fa">
              click to zoom
            </text>
          </g>
        );
      })}

      {/* L3 Cache */}
      <rect x={60} y={310} width={300} height={50} rx={6} fill="#fef3c7" stroke="#f59e0b" strokeWidth={1} />
      <text x={210} y={340} textAnchor="middle" fontSize={13} fontWeight={600} fill="#92400e">
        L3 Cache (shared) — 32 MB
      </text>

      {/* GPU Cores */}
      <g className="chip-block">
        <rect x={400} y={40} width={240} height={200} rx={6} fill="#d1fae5" stroke="#10b981" strokeWidth={1.5} />
        <text x={520} y={70} textAnchor="middle" fontSize={14} fontWeight={700} fill="#065f46">
          GPU
        </text>
        {/* Grid of tiny cores */}
        {Array.from({ length: 48 }, (_, i) => {
          const r = Math.floor(i / 8);
          const c = i % 8;
          return (
            <rect
              key={i}
              x={418 + c * 27}
              y={85 + r * 22}
              width={20}
              height={15}
              rx={2}
              fill="#a7f3d0"
              stroke="#34d399"
              strokeWidth={0.5}
            />
          );
        })}
        <text x={520} y={230} textAnchor="middle" fontSize={9} fill="#047857">
          thousands of small cores
        </text>
      </g>

      {/* Memory Controller */}
      <rect x={400} y={260} width={240} height={45} rx={6} fill="#ede9fe" stroke="#8b5cf6" strokeWidth={1} />
      <text x={520} y={288} textAnchor="middle" fontSize={12} fontWeight={600} fill="#5b21b6">
        Memory Controller
      </text>

      {/* I/O */}
      <rect x={400} y={315} width={240} height={45} rx={6} fill="#fce7f3" stroke="#ec4899" strokeWidth={1} />
      <text x={520} y={343} textAnchor="middle" fontSize={12} fontWeight={600} fill="#9d174d">
        I/O &amp; Interconnect
      </text>

      {/* Scale callout */}
      <text x={350} y={395} textAnchor="middle" fontSize={10} fill="#94a3b8" fontFamily="var(--font)">
        ~15 billion transistors on a die smaller than your thumbnail
      </text>
    </svg>
  );
}

function CoreView({ onZoom }: { onZoom: (z: ZoomLevel) => void }) {
  return (
    <svg viewBox="0 0 700 380" className="circuit-svg">
      <rect x={20} y={10} width={660} height={360} rx={8} fill="#eff6ff" stroke="#3b82f6" strokeWidth={2} />
      <text x={350} y={36} textAnchor="middle" fontSize={16} fontWeight={700} fill="#1e40af">CPU Core</text>

      {/* Fetch/Decode */}
      <rect x={40} y={50} width={200} height={70} rx={6} fill="#fff" stroke="#6366f1" strokeWidth={1.5} />
      <text x={140} y={80} textAnchor="middle" fontSize={12} fontWeight={600} fill="#4338ca">Fetch &amp; Decode</text>
      <text x={140} y={100} textAnchor="middle" fontSize={9} fill="#6366f1">Reads instructions</text>

      {/* Branch Predictor */}
      <rect x={260} y={50} width={160} height={70} rx={6} fill="#fff" stroke="#8b5cf6" strokeWidth={1.5} />
      <text x={340} y={80} textAnchor="middle" fontSize={12} fontWeight={600} fill="#6d28d9">Branch Predictor</text>
      <text x={340} y={100} textAnchor="middle" fontSize={9} fill="#8b5cf6">Guesses next instruction</text>

      {/* Scheduler */}
      <rect x={440} y={50} width={220} height={70} rx={6} fill="#fff" stroke="#0891b2" strokeWidth={1.5} />
      <text x={550} y={80} textAnchor="middle" fontSize={12} fontWeight={600} fill="#155e75">Scheduler / Dispatcher</text>
      <text x={550} y={100} textAnchor="middle" fontSize={9} fill="#0891b2">Assigns work to units</text>

      {/* Arrow down */}
      <line x1={350} y1={120} x2={350} y2={145} stroke="#94a3b8" strokeWidth={1.5} markerEnd="url(#arrowDown)" />

      {/* Execution Units */}
      <g className="chip-block chip-block-clickable" onClick={() => onZoom('alu')}>
        <rect x={40} y={150} width={145} height={80} rx={6} fill="#dbeafe" stroke="#2563eb" strokeWidth={2} />
        <text x={112} y={180} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d4ed8">ALU #1</text>
        <text x={112} y={200} textAnchor="middle" fontSize={9} fill="#3b82f6">Integer math</text>
        <text x={112} y={215} textAnchor="middle" fontSize={8} fill="#60a5fa">click to zoom</text>
      </g>

      <g className="chip-block chip-block-clickable" onClick={() => onZoom('alu')}>
        <rect x={200} y={150} width={145} height={80} rx={6} fill="#dbeafe" stroke="#2563eb" strokeWidth={2} />
        <text x={272} y={180} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d4ed8">ALU #2</text>
        <text x={272} y={200} textAnchor="middle" fontSize={9} fill="#3b82f6">Integer math</text>
      </g>

      <rect x={360} y={150} width={145} height={80} rx={6} fill="#fef3c7" stroke="#d97706" strokeWidth={1.5} />
      <text x={432} y={180} textAnchor="middle" fontSize={13} fontWeight={700} fill="#92400e">FPU</text>
      <text x={432} y={200} textAnchor="middle" fontSize={9} fill="#d97706">Floating-point</text>

      <rect x={520} y={150} width={140} height={80} rx={6} fill="#d1fae5" stroke="#059669" strokeWidth={1.5} />
      <text x={590} y={180} textAnchor="middle" fontSize={13} fontWeight={700} fill="#065f46">SIMD</text>
      <text x={590} y={200} textAnchor="middle" fontSize={9} fill="#059669">Vector operations</text>

      {/* Register File */}
      <rect x={40} y={250} width={300} height={50} rx={6} fill="#f1f5f9" stroke="#475569" strokeWidth={1} />
      <text x={190} y={280} textAnchor="middle" fontSize={12} fontWeight={600} fill="#334155">Register File (64 × 64-bit)</text>

      {/* L1 Cache */}
      <rect x={360} y={250} width={300} height={50} rx={6} fill="#fef3c7" stroke="#f59e0b" strokeWidth={1} />
      <text x={510} y={280} textAnchor="middle" fontSize={12} fontWeight={600} fill="#92400e">L1 Cache (64 KB I + 64 KB D)</text>

      {/* L2 Cache */}
      <rect x={40} y={320} width={620} height={35} rx={6} fill="#fef3c7" stroke="#eab308" strokeWidth={1} opacity={0.7} />
      <text x={350} y={342} textAnchor="middle" fontSize={11} fontWeight={600} fill="#a16207">L2 Cache (1-2 MB)</text>

      <defs>
        <marker id="arrowDown" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M 1 1 L 4 7 L 7 1" fill="none" stroke="#94a3b8" strokeWidth={1.5} />
        </marker>
      </defs>
    </svg>
  );
}

function ALUView({ onZoom }: { onZoom: (z: ZoomLevel) => void }) {
  return (
    <svg viewBox="0 0 700 350" className="circuit-svg">
      <text x={350} y={30} textAnchor="middle" fontSize={16} fontWeight={700} fill="#1e40af">
        Inside the ALU
      </text>
      <text x={350} y={50} textAnchor="middle" fontSize={10} fill="#64748b">
        A 64-bit ALU contains thousands of logic gates working in parallel
      </text>

      {/* The ALU trapezoid */}
      <path d="M 200 70 L 500 70 L 470 300 L 230 300 Z" fill="#eff6ff" stroke="#3b82f6" strokeWidth={2} />

      {/* Inputs */}
      <text x={260} y={62} fontSize={12} fontWeight={600} fill="#1e40af">A (64 bits)</text>
      <text x={400} y={62} fontSize={12} fontWeight={600} fill="#1e40af">B (64 bits)</text>

      {/* Internal blocks */}
      <g className="chip-block chip-block-clickable" onClick={() => onZoom('gates')}>
        <rect x={240} y={90} width={110} height={45} rx={4} fill="#fff" stroke="#2563eb" strokeWidth={1.5} />
        <text x={295} y={110} textAnchor="middle" fontSize={10} fontWeight={600} fill="#1d4ed8">64-bit Adder</text>
        <text x={295} y={125} textAnchor="middle" fontSize={8} fill="#60a5fa">~320 gates</text>
      </g>

      <g className="chip-block chip-block-clickable" onClick={() => onZoom('gates')}>
        <rect x={365} y={90} width={110} height={45} rx={4} fill="#fff" stroke="#2563eb" strokeWidth={1.5} />
        <text x={420} y={110} textAnchor="middle" fontSize={10} fontWeight={600} fill="#1d4ed8">Bitwise Logic</text>
        <text x={420} y={125} textAnchor="middle" fontSize={8} fill="#60a5fa">AND/OR/XOR</text>
      </g>

      <rect x={240} y={150} width={110} height={45} rx={4} fill="#fff" stroke="#2563eb" strokeWidth={1.5} />
      <text x={295} y={170} textAnchor="middle" fontSize={10} fontWeight={600} fill="#1d4ed8">Shifter</text>
      <text x={295} y={185} textAnchor="middle" fontSize={8} fill="#60a5fa">barrel shift</text>

      <rect x={365} y={150} width={110} height={45} rx={4} fill="#fff" stroke="#2563eb" strokeWidth={1.5} />
      <text x={420} y={170} textAnchor="middle" fontSize={10} fontWeight={600} fill="#1d4ed8">Comparator</text>
      <text x={420} y={185} textAnchor="middle" fontSize={8} fill="#60a5fa">set flags</text>

      {/* Multiplexer */}
      <rect x={280} y={215} width={160} height={35} rx={4} fill="#fef3c7" stroke="#f59e0b" strokeWidth={1.5} />
      <text x={360} y={237} textAnchor="middle" fontSize={11} fontWeight={600} fill="#92400e">Output Mux</text>

      {/* Flags */}
      <rect x={280} y={260} width={160} height={25} rx={4} fill="#f1f5f9" stroke="#475569" strokeWidth={1} />
      <text x={360} y={278} textAnchor="middle" fontSize={10} fill="#334155">Flags: Z N C V</text>

      {/* Output */}
      <text x={350} y={320} textAnchor="middle" fontSize={12} fontWeight={600} fill="#1e40af">Result (64 bits)</text>

      {/* Scale note */}
      <text x={600} y={90} textAnchor="middle" fontSize={9} fill="#94a3b8" fontFamily="'JetBrains Mono', monospace">
        click a block
      </text>
      <text x={600} y={105} textAnchor="middle" fontSize={9} fill="#94a3b8" fontFamily="'JetBrains Mono', monospace">
        to zoom in
      </text>

      {/* Gate count sidebar */}
      <g>
        <rect x={540} y={130} width={140} height={140} rx={6} fill="#f8fafc" stroke="#e2e8f0" strokeWidth={1} />
        <text x={610} y={150} textAnchor="middle" fontSize={10} fontWeight={700} fill="#334155">Gate Count</text>
        <text x={610} y={170} textAnchor="middle" fontSize={9} fill="#64748b">64-bit Adder: ~320</text>
        <text x={610} y={185} textAnchor="middle" fontSize={9} fill="#64748b">Logic block: ~192</text>
        <text x={610} y={200} textAnchor="middle" fontSize={9} fill="#64748b">Shifter: ~400</text>
        <text x={610} y={215} textAnchor="middle" fontSize={9} fill="#64748b">Comparator: ~200</text>
        <text x={610} y={230} textAnchor="middle" fontSize={9} fill="#64748b">Mux: ~128</text>
        <line x1={560} y1={238} x2={660} y2={238} stroke="#e2e8f0" strokeWidth={1} />
        <text x={610} y={258} textAnchor="middle" fontSize={10} fontWeight={700} fill="#1e40af">Total: ~1,200+</text>
      </g>
    </svg>
  );
}

function GatesView({ onZoom }: { onZoom: (z: ZoomLevel) => void }) {
  return (
    <svg viewBox="0 0 700 340" className="circuit-svg">
      <text x={350} y={28} textAnchor="middle" fontSize={16} fontWeight={700} fill="#1e40af">
        Logic Gates from Transistors
      </text>

      {/* NAND gate — the universal gate */}
      <g>
        <rect x={30} y={50} width={200} height={130} rx={8} fill="#fef3c7" stroke="#f59e0b" strokeWidth={2} />
        <text x={130} y={72} textAnchor="middle" fontSize={12} fontWeight={700} fill="#92400e">NAND Gate</text>
        <text x={130} y={88} textAnchor="middle" fontSize={9} fill="#b45309">4 transistors — the universal gate</text>

        {/* Simplified CMOS diagram */}
        {/* PMOS pair (parallel) */}
        <text x={60} y={108} fontSize={8} fill="#6b7280">PMOS</text>
        <rect x={60} y={112} width={50} height={20} rx={3} fill="#fde68a" stroke="#d97706" strokeWidth={1} />
        <rect x={120} y={112} width={50} height={20} rx={3} fill="#fde68a" stroke="#d97706" strokeWidth={1} />
        <text x={85} y={126} textAnchor="middle" fontSize={8} fill="#92400e">P1</text>
        <text x={145} y={126} textAnchor="middle" fontSize={8} fill="#92400e">P2</text>

        {/* NMOS pair (series) */}
        <text x={80} y={148} fontSize={8} fill="#6b7280">NMOS</text>
        <rect x={80} y={152} width={70} height={18} rx={3} fill="#bfdbfe" stroke="#2563eb" strokeWidth={1} />
        <text x={115} y={165} textAnchor="middle" fontSize={8} fill="#1d4ed8">N1 + N2</text>
      </g>

      {/* NOT gate */}
      <g>
        <rect x={250} y={50} width={180} height={130} rx={8} fill="#ede9fe" stroke="#8b5cf6" strokeWidth={2} />
        <text x={340} y={72} textAnchor="middle" fontSize={12} fontWeight={700} fill="#5b21b6">NOT Gate (Inverter)</text>
        <text x={340} y={88} textAnchor="middle" fontSize={9} fill="#7c3aed">2 transistors</text>

        <text x={290} y={108} fontSize={8} fill="#6b7280">Vdd</text>
        <rect x={290} y={112} width={100} height={18} rx={3} fill="#fde68a" stroke="#d97706" strokeWidth={1} />
        <text x={340} y={125} textAnchor="middle" fontSize={8} fill="#92400e">PMOS</text>
        <rect x={290} y={140} width={100} height={18} rx={3} fill="#bfdbfe" stroke="#2563eb" strokeWidth={1} />
        <text x={340} y={153} textAnchor="middle" fontSize={8} fill="#1d4ed8">NMOS</text>
        <text x={290} y={172} fontSize={8} fill="#6b7280">GND</text>
      </g>

      {/* AND = NAND + NOT */}
      <g>
        <rect x={450} y={50} width={230} height={130} rx={8} fill="#dbeafe" stroke="#3b82f6" strokeWidth={2} />
        <text x={565} y={72} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1e40af">AND Gate</text>
        <text x={565} y={88} textAnchor="middle" fontSize={9} fill="#3b82f6">6 transistors = NAND + NOT</text>

        <rect x={470} y={100} width={70} height={35} rx={4} fill="#fef3c7" stroke="#f59e0b" strokeWidth={1} />
        <text x={505} y={122} textAnchor="middle" fontSize={9} fontWeight={600} fill="#92400e">NAND</text>

        <line x1={540} y1={118} x2={570} y2={118} stroke="#94a3b8" strokeWidth={1.5} />
        <text x={555} y={112} fontSize={8} fill="#94a3b8">&rarr;</text>

        <rect x={570} y={100} width={55} height={35} rx={4} fill="#ede9fe" stroke="#8b5cf6" strokeWidth={1} />
        <text x={597} y={122} textAnchor="middle" fontSize={9} fontWeight={600} fill="#5b21b6">NOT</text>

        <text x={565} y={160} textAnchor="middle" fontSize={8} fill="#60a5fa">4 + 2 = 6 transistors</text>
      </g>

      {/* Full adder composition */}
      <g className="chip-block chip-block-clickable" onClick={() => onZoom('transistor')}>
        <rect x={30} y={200} width={650} height={120} rx={8} fill="#f0fdf4" stroke="#22c55e" strokeWidth={2} />
        <text x={355} y={225} textAnchor="middle" fontSize={13} fontWeight={700} fill="#166534">
          Full Adder = 5 Gates = ~28 Transistors
        </text>

        {/* Gate chain */}
        {['XOR', 'XOR', 'AND', 'AND', 'OR'].map((gate, i) => (
          <g key={i}>
            <rect
              x={55 + i * 125}
              y={240}
              width={100}
              height={36}
              rx={4}
              fill="#fff"
              stroke={gate === 'XOR' ? '#0ea5e9' : gate === 'AND' ? '#3b82f6' : '#f59e0b'}
              strokeWidth={1.5}
            />
            <text
              x={105 + i * 125}
              y={258}
              textAnchor="middle"
              fontSize={11}
              fontWeight={600}
              fill="#334155"
            >
              {gate}
            </text>
            <text
              x={105 + i * 125}
              y={270}
              textAnchor="middle"
              fontSize={8}
              fill="#94a3b8"
            >
              {gate === 'XOR' ? '~12T' : gate === 'AND' ? '6T' : '6T'}
            </text>
            {i < 4 && (
              <line
                x1={155 + i * 125}
                y1={258}
                x2={175 + i * 125}
                y2={258}
                stroke="#cbd5e1"
                strokeWidth={1}
              />
            )}
          </g>
        ))}

        <text x={355} y={305} textAnchor="middle" fontSize={9} fill="#22c55e" fontStyle="italic">
          Click to see the transistor — the fundamental switch
        </text>
      </g>
    </svg>
  );
}

function TransistorView() {
  const [gate, setGate] = useState<Bit>(0);
  const isOn = gate === 1;

  return (
    <div className="transistor-view">
      <div className="transistor-header">
        <div>
          <div className="transistor-title">The Transistor — The Fundamental Switch</div>
          <div className="transistor-subtitle">Everything in a computer is built from billions of these</div>
        </div>
        <div className="transistor-toggle">
          <span className="transistor-toggle-label">Gate</span>
          <BitToggle value={gate} onChange={setGate} label={isOn ? 'HIGH' : 'LOW'} />
          <span className={`transistor-state ${isOn ? 'transistor-state-on' : 'transistor-state-off'}`}>
            {isOn ? 'ON' : 'OFF'}
          </span>
        </div>
      </div>

      <svg viewBox="0 0 700 380" className="circuit-svg">
        {/* MOSFET Symbol */}
        <g transform="translate(180, 80)">
          <rect x={-10} y={-10} width={200} height={250} rx={12} fill="#fdfcf9" stroke="#e6e1d7" strokeWidth={1} />

          {/* Gate terminal */}
          <line x1={0} y1={115} x2={50} y2={115} className="transistor-gate" />
          <text x={-10} y={120} textAnchor="end" fontSize={12} fontWeight={700} fill="#d99a2b">Gate</text>

          {/* Gate plate */}
          <line x1={55} y1={50} x2={55} y2={180} className="transistor-gate" />

          {/* Channel */}
          <line x1={70} y1={50} x2={70} y2={180} className={`transistor-channel ${isOn ? 'transistor-channel-on' : ''}`} />

          {/* Source */}
          <line x1={70} y1={50} x2={150} y2={50} className={`transistor-wire ${isOn ? 'transistor-wire-on' : ''}`} />
          <text x={160} y={55} fontSize={12} fontWeight={700} fill="#1f6fb2">Source</text>

          {/* Drain */}
          <line x1={70} y1={180} x2={150} y2={180} className={`transistor-wire ${isOn ? 'transistor-wire-on' : ''}`} />
          <text x={160} y={185} fontSize={12} fontWeight={700} fill="#c0483b">Drain</text>

          {/* Current flow arrow */}
          {isOn && (
            <path
              d="M 90 60 L 90 170"
              className="transistor-current"
              markerEnd="url(#current-arrow)"
            />
          )}

          <defs>
            <marker id="current-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 Z" fill="#1fa6b8" />
            </marker>
          </defs>

          {/* Labels */}
          <text x={90} y={220} textAnchor="middle" fontSize={10} fill="#7a8795">MOSFET Symbol</text>
        </g>

        {/* How it works */}
        <g transform="translate(420, 80)">
          <rect x={0} y={-10} width={250} height={250} rx={12} fill="#fdfcf9" stroke="#e6e1d7" strokeWidth={1} />

          <text x={125} y={18} textAnchor="middle" fontSize={12} fontWeight={700} fill="#334155">How it works</text>

          <rect
            x={20}
            y={35}
            width={90}
            height={80}
            rx={6}
            className={`transistor-card ${!isOn ? 'transistor-card-active' : ''}`}
          />
          <text x={65} y={55} textAnchor="middle" fontSize={10} fontWeight={600} fill="#b14a3e">Gate = LOW</text>
          <text x={65} y={75} textAnchor="middle" fontSize={20} fill="#b14a3e">OFF</text>
          <text x={65} y={95} textAnchor="middle" fontSize={8} fill="#c35b4f">No current flows</text>
          <text x={65} y={108} textAnchor="middle" fontSize={9} fontWeight={600} fill="#b14a3e">= Logic 0</text>

          <rect
            x={140}
            y={35}
            width={90}
            height={80}
            rx={6}
            className={`transistor-card ${isOn ? 'transistor-card-active' : ''}`}
          />
          <text x={185} y={55} textAnchor="middle" fontSize={10} fontWeight={600} fill="#1b8a5a">Gate = HIGH</text>
          <text x={185} y={75} textAnchor="middle" fontSize={20} fill="#1b8a5a">ON</text>
          <text x={185} y={95} textAnchor="middle" fontSize={8} fill="#2b9b6a">Current flows</text>
          <text x={185} y={108} textAnchor="middle" fontSize={9} fontWeight={600} fill="#1b8a5a">= Logic 1</text>

          <line x1={20} y1={135} x2={230} y2={135} stroke="#e2e8f0" strokeWidth={1} />
          <text x={125} y={158} textAnchor="middle" fontSize={10} fontWeight={600} fill="#334155">Scale</text>
          <text x={125} y={178} textAnchor="middle" fontSize={9} fill="#64748b">Modern: ~3 nm wide</text>
          <text x={125} y={193} textAnchor="middle" fontSize={9} fill="#64748b">≈ 20 silicon atoms</text>
          <text x={125} y={208} textAnchor="middle" fontSize={9} fill="#64748b">Switches ~3 GHz</text>
          <text x={125} y={223} textAnchor="middle" fontSize={9} fill="#64748b">= 3 billion times/sec</text>
        </g>

        {/* Scale comparison at bottom */}
        <g transform="translate(40, 340)">
          <rect x={0} y={-5} width={620} height={36} rx={10} fill="#e5f6f8" stroke="#b9dfe6" strokeWidth={1} />
          <text x={310} y={18} textAnchor="middle" fontSize={11} fill="#1a7f8f" fontWeight={600}>
            Your fingernail width (~1 cm) could hold ~3,000,000 transistors side-by-side at 3nm
          </text>
        </g>

        <text x={350} y={320} textAnchor="middle" fontSize={11} fill="#7a8795">
          Output logic = {isOn ? '1' : '0'}
        </text>
      </svg>
    </div>
  );
}
