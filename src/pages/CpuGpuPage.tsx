import { useState, useEffect, useRef, useCallback } from 'react';
import { ExplanationPanel } from '../components/ExplanationPanel';

type DemoState = 'idle' | 'running' | 'done';

export function CpuGpuPage() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>CPU vs GPU</h1>
        <p className="page-subtitle">
          Why processors come in two flavors — and how they power modern computing
        </p>
      </div>

      <div className="page-content">
        <div className="circuit-area">
          <ArchitectureComparison />
        </div>

        <div className="circuit-area">
          <h3 className="section-title">Parallel vs Sequential: A Race</h3>
          <p className="section-desc">
            Watch a CPU process tasks one-by-one while a GPU handles them all at once.
          </p>
          <ParallelDemo />
        </div>

        <div className="circuit-area">
          <h3 className="section-title">The Scale of Modern Computing</h3>
          <ScaleViz />
        </div>

        <ExplanationPanel
          title="Why Two Architectures?"
          callout="CPUs are fast runners. GPUs are armies of joggers. The best approach depends on the task."
        >
          <p>
            A <strong>CPU</strong> has a few powerful cores optimized for complex,
            sequential tasks — branching logic, operating system management,
            single-threaded algorithms.
          </p>
          <p>
            A <strong>GPU</strong> has thousands of simple cores designed for the
            same operation on many data points simultaneously — pixel shading, matrix
            multiplication, neural network training.
          </p>
          <ul>
            <li><strong>Web browsing, compiling code</strong> → CPU (complex decisions)</li>
            <li><strong>Rendering 3D graphics</strong> → GPU (millions of pixels in parallel)</li>
            <li><strong>Training AI models</strong> → GPU (massive matrix math)</li>
            <li><strong>Video encoding</strong> → both (CPU orchestrates, GPU crunches frames)</li>
            <li><strong>Scientific simulation</strong> → GPU (weather, physics, molecular dynamics)</li>
          </ul>
          <p>
            Modern systems use <strong>heterogeneous computing</strong>: CPU and GPU
            working together, each handling what it does best. Apple's M-series chips
            put CPU, GPU, and Neural Engine on a single die.
          </p>
        </ExplanationPanel>
      </div>
    </div>
  );
}

/* ─── Architecture Comparison ─── */

function ArchitectureComparison() {
  return (
    <div className="arch-compare">
      <svg viewBox="0 0 750 400" className="circuit-svg">
        {/* CPU Side */}
        <g>
          <text x={175} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fill="#1e40af">CPU</text>
          <text x={175} y={45} textAnchor="middle" fontSize={10} fill="#64748b">Few powerful cores</text>

          <rect x={20} y={55} width={310} height={330} rx={10} fill="#eff6ff" stroke="#3b82f6" strokeWidth={2} />

          {/* 4 large CPU cores */}
          {[0, 1, 2, 3].map((i) => {
            const row = Math.floor(i / 2);
            const col = i % 2;
            return (
              <g key={i}>
                <rect
                  x={40 + col * 140}
                  y={70 + row * 90}
                  width={120}
                  height={70}
                  rx={6}
                  fill="#dbeafe"
                  stroke="#2563eb"
                  strokeWidth={1.5}
                />
                <text
                  x={100 + col * 140}
                  y={100 + row * 90}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  fill="#1d4ed8"
                >
                  Core {i}
                </text>
                <text
                  x={100 + col * 140}
                  y={118 + row * 90}
                  textAnchor="middle"
                  fontSize={8}
                  fill="#3b82f6"
                >
                  ALU + FPU + Branch
                </text>
                <text
                  x={100 + col * 140}
                  y={130 + row * 90}
                  textAnchor="middle"
                  fontSize={8}
                  fill="#60a5fa"
                >
                  Complex, fast
                </text>
              </g>
            );
          })}

          {/* Control unit */}
          <rect x={40} y={260} width={120} height={40} rx={4} fill="#ede9fe" stroke="#8b5cf6" strokeWidth={1} />
          <text x={100} y={284} textAnchor="middle" fontSize={10} fontWeight={600} fill="#5b21b6">Control Unit</text>

          {/* Large cache */}
          <rect x={180} y={260} width={130} height={40} rx={4} fill="#fef3c7" stroke="#f59e0b" strokeWidth={1} />
          <text x={245} y={284} textAnchor="middle" fontSize={10} fontWeight={600} fill="#92400e">L3 Cache 32MB</text>

          {/* Memory interface */}
          <rect x={40} y={320} width={270} height={35} rx={4} fill="#f1f5f9" stroke="#94a3b8" strokeWidth={1} />
          <text x={175} y={342} textAnchor="middle" fontSize={10} fill="#475569">Memory Controller</text>
        </g>

        {/* Divider */}
        <line x1={370} y1={55} x2={370} y2={385} stroke="#e2e8f0" strokeWidth={1} strokeDasharray="6 4" />
        <text x={375} y={395} fontSize={9} fill="#94a3b8">vs</text>

        {/* GPU Side */}
        <g>
          <text x={560} y={28} textAnchor="middle" fontSize={18} fontWeight={700} fill="#065f46">GPU</text>
          <text x={560} y={45} textAnchor="middle" fontSize={10} fill="#64748b">Thousands of simple cores</text>

          <rect x={400} y={55} width={330} height={330} rx={10} fill="#f0fdf4" stroke="#22c55e" strokeWidth={2} />

          {/* Streaming Multiprocessors label */}
          <text x={565} y={75} textAnchor="middle" fontSize={10} fontWeight={600} fill="#166534">
            Streaming Multiprocessors (SMs)
          </text>

          {/* Grid of tiny cores - 10x14 = 140 visible, representing thousands */}
          {Array.from({ length: 140 }, (_, i) => {
            const row = Math.floor(i / 14);
            const col = i % 14;
            return (
              <rect
                key={i}
                x={415 + col * 22}
                y={85 + row * 22}
                width={17}
                height={17}
                rx={2}
                fill="#bbf7d0"
                stroke="#4ade80"
                strokeWidth={0.5}
              />
            );
          })}

          {/* Representing more */}
          <text x={565} y={315} textAnchor="middle" fontSize={9} fill="#047857">
            (showing 140 — real GPUs have 10,000+)
          </text>

          {/* Small shared memory */}
          <rect x={420} y={330} width={100} height={30} rx={4} fill="#fef3c7" stroke="#f59e0b" strokeWidth={1} />
          <text x={470} y={350} textAnchor="middle" fontSize={9} fontWeight={600} fill="#92400e">Shared Mem</text>

          {/* Memory */}
          <rect x={540} y={330} width={170} height={30} rx={4} fill="#f1f5f9" stroke="#94a3b8" strokeWidth={1} />
          <text x={625} y={350} textAnchor="middle" fontSize={9} fill="#475569">HBM (High Bandwidth)</text>
        </g>
      </svg>

      <div className="arch-stats">
        <div className="arch-stat">
          <div className="arch-stat-header cpu-color">CPU</div>
          <div className="arch-stat-row"><span>Cores</span><span>4–24</span></div>
          <div className="arch-stat-row"><span>Clock Speed</span><span>3–5 GHz</span></div>
          <div className="arch-stat-row"><span>Cache</span><span>32–96 MB</span></div>
          <div className="arch-stat-row"><span>Strength</span><span>Sequential</span></div>
        </div>
        <div className="arch-stat">
          <div className="arch-stat-header gpu-color">GPU</div>
          <div className="arch-stat-row"><span>Cores</span><span>1,000–16,000+</span></div>
          <div className="arch-stat-row"><span>Clock Speed</span><span>1–2 GHz</span></div>
          <div className="arch-stat-row"><span>Cache</span><span>6–50 MB</span></div>
          <div className="arch-stat-row"><span>Strength</span><span>Parallel</span></div>
        </div>
      </div>
    </div>
  );
}

/* ─── Parallel Demo ─── */

const TASK_COUNT = 16;

function ParallelDemo() {
  const [state, setState] = useState<DemoState>('idle');
  const [cpuDone, setCpuDone] = useState(0);
  const [gpuDone, setGpuDone] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [cpuTime, setCpuTime] = useState(0);
  const [gpuTime, setGpuTime] = useState(0);

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setState('idle');
    setCpuDone(0);
    setGpuDone(0);
    setCpuTime(0);
    setGpuTime(0);
  }, []);

  const start = useCallback(() => {
    reset();
    setState('running');
    const startTime = Date.now();
    let cpu = 0;
    let gpuFinished = false;
    let cpuFinished = false;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;

      // CPU processes one task every 200ms
      const newCpu = Math.min(TASK_COUNT, Math.floor(elapsed / 200));
      if (newCpu !== cpu) {
        cpu = newCpu;
        setCpuDone(cpu);
        if (cpu >= TASK_COUNT && !cpuFinished) {
          cpuFinished = true;
          setCpuTime(elapsed);
        }
      }

      // GPU processes all tasks after an initial 300ms "dispatch" overhead,
      // then completes all in ~400ms
      if (elapsed >= 300 && !gpuFinished) {
        const gpuProgress = Math.min(TASK_COUNT, Math.floor((elapsed - 300) / 25));
        setGpuDone(gpuProgress);
        if (gpuProgress >= TASK_COUNT) {
          gpuFinished = true;
          setGpuTime(elapsed);
        }
      }

      if (cpuFinished && gpuFinished) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setState('done');
      }
    }, 30);
  }, [reset]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="parallel-demo">
      <div className="demo-controls">
        <button
          className="flow-btn flow-btn-primary"
          onClick={state === 'idle' ? start : reset}
        >
          {state === 'idle' ? 'Start Race' : state === 'running' ? 'Reset' : 'Run Again'}
        </button>
        <span className="demo-task-count">Processing {TASK_COUNT} tasks</span>
      </div>

      <div className="demo-lanes">
        {/* CPU Lane */}
        <div className="demo-lane">
          <div className="lane-header">
            <span className="lane-label cpu-color">CPU (sequential)</span>
            {cpuTime > 0 && <span className="lane-time">{(cpuTime / 1000).toFixed(1)}s</span>}
          </div>
          <div className="lane-tasks">
            {Array.from({ length: TASK_COUNT }, (_, i) => (
              <div
                key={i}
                className={`lane-task ${i < cpuDone ? 'lane-task-done' : ''} ${i === cpuDone && state === 'running' ? 'lane-task-active' : ''}`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <span className="task-num">{i + 1}</span>
              </div>
            ))}
          </div>
          <div className="lane-progress">
            <div className="lane-bar" style={{ width: `${(cpuDone / TASK_COUNT) * 100}%` }} />
          </div>
        </div>

        {/* GPU Lane */}
        <div className="demo-lane">
          <div className="lane-header">
            <span className="lane-label gpu-color">GPU (parallel)</span>
            {gpuTime > 0 && <span className="lane-time">{(gpuTime / 1000).toFixed(1)}s</span>}
          </div>
          <div className="lane-tasks">
            {Array.from({ length: TASK_COUNT }, (_, i) => (
              <div
                key={i}
                className={`lane-task lane-task-gpu ${i < gpuDone ? 'lane-task-done-gpu' : ''} ${gpuDone > 0 && i >= gpuDone && state === 'running' ? 'lane-task-active-gpu' : ''}`}
              >
                <span className="task-num">{i + 1}</span>
              </div>
            ))}
          </div>
          <div className="lane-progress">
            <div className="lane-bar lane-bar-gpu" style={{ width: `${(gpuDone / TASK_COUNT) * 100}%` }} />
          </div>
        </div>
      </div>

      {state === 'done' && (
        <div className="demo-result">
          GPU finished <strong>{(cpuTime / gpuTime).toFixed(1)}x faster</strong> for
          this parallel workload. With real-world tasks (thousands of operations),
          the speedup can be <strong>100x–1000x</strong>.
        </div>
      )}
    </div>
  );
}

/* ─── Scale Visualization ─── */

function ScaleViz() {
  const items = [
    {
      label: 'Our 4-bit ALU',
      gates: '~30',
      transistors: '~120',
      color: '#3b82f6',
      width: 1,
    },
    {
      label: 'Intel 4004 (1971)',
      gates: '~600',
      transistors: '2,300',
      color: '#8b5cf6',
      width: 2,
    },
    {
      label: 'Intel 386 (1985)',
      gates: '~70K',
      transistors: '275,000',
      color: '#06b6d4',
      width: 6,
    },
    {
      label: 'Pentium (1993)',
      gates: '~800K',
      transistors: '3.1M',
      color: '#f59e0b',
      width: 15,
    },
    {
      label: 'Apple A4 (2010)',
      gates: '~200M',
      transistors: '800M',
      color: '#10b981',
      width: 40,
    },
    {
      label: 'Apple M4 Pro (2024)',
      gates: '~7B',
      transistors: '28B',
      color: '#ef4444',
      width: 100,
    },
    {
      label: 'NVIDIA H100 (2022)',
      gates: '~20B',
      transistors: '80B',
      color: '#22c55e',
      width: 100,
    },
  ];

  return (
    <div className="scale-viz">
      <div className="scale-bars">
        {items.map((item) => (
          <div key={item.label} className="scale-row">
            <div className="scale-label">
              <span className="scale-name">{item.label}</span>
              <span className="scale-count">{item.transistors} transistors</span>
            </div>
            <div className="scale-bar-track">
              <div
                className="scale-bar-fill"
                style={{
                  width: `${item.width}%`,
                  backgroundColor: item.color,
                  minWidth: item.width < 3 ? '4px' : undefined,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="scale-callout">
        <strong>Moore's Law in action:</strong> Transistor counts have doubled roughly every
        2 years for 50+ years. The NVIDIA H100 GPU has{' '}
        <strong>34 million times</strong> more transistors than the Intel 4004, the first
        commercial microprocessor. This exponential growth powers everything from
        smartphones to AI training clusters that cost hundreds of millions of dollars.
      </div>

      <div className="real-world-grid">
        <RealWorldCard
          title="ChatGPT Inference"
          detail="~10,000 H100 GPUs"
          sub="Each with 80B transistors"
          total="800 trillion transistors working together"
          color="#8b5cf6"
        />
        <RealWorldCard
          title="Your Smartphone"
          detail="1 SoC (~15-20B transistors)"
          sub="CPU + GPU + Neural Engine"
          total="More power than 1990s supercomputers"
          color="#0ea5e9"
        />
        <RealWorldCard
          title="Game Console (PS5)"
          detail="1 custom AMD APU"
          sub="~10B transistors, 36 GPU cores"
          total="Rendering millions of polygons/sec"
          color="#10b981"
        />
        <RealWorldCard
          title="AI Training Cluster"
          detail="25,000+ H100 GPUs"
          sub="Connected via high-speed fabric"
          total="~2 quadrillion transistors"
          color="#f59e0b"
        />
      </div>
    </div>
  );
}

function RealWorldCard({
  title,
  detail,
  sub,
  total,
  color,
}: {
  title: string;
  detail: string;
  sub: string;
  total: string;
  color: string;
}) {
  return (
    <div className="rw-card" style={{ borderTopColor: color }}>
      <h4 className="rw-title">{title}</h4>
      <div className="rw-detail">{detail}</div>
      <div className="rw-sub">{sub}</div>
      <div className="rw-total">{total}</div>
    </div>
  );
}
