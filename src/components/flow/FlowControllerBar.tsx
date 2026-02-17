import { useId } from 'react';
import type { FlowController } from './useFlowController';

interface FlowControllerBarProps {
  flow: FlowController;
  status?: string;
}

export function FlowControllerBar({ flow, status }: FlowControllerBarProps) {
  const sliderId = useId();
  const { running, stepIndex, maxSteps, speed, mode, step, toggleRun, reset, setSpeed } = flow;
  const modeLabel = mode === 'instant' ? 'Instant' : mode === 'step' ? 'Step' : 'Run';
  const stepLabel = stepIndex >= 0 ? `${stepIndex + 1} / ${maxSteps}` : `- / ${maxSteps}`;

  return (
    <div className="flow-controller">
      <div className="flow-bar" role="group" aria-label="Flow controller">
        <div className="flow-status">
          <span className="flow-mode">Mode: {modeLabel}</span>
          <span className="flow-step-count">Step {stepLabel}</span>
        </div>

        <div className="flow-actions">
          <button className="flow-btn flow-btn-primary" onClick={step}>
            Step
          </button>
          <button className={`flow-btn ${running ? 'flow-btn-stop' : ''}`} onClick={toggleRun}>
            {running ? 'Pause' : 'Run'}
          </button>
          <button className="flow-btn" onClick={reset}>
            Reset
          </button>
          <div className="flow-speed">
            <label className="flow-label" htmlFor={sliderId}>Speed</label>
            <input
              id={sliderId}
              type="range"
              min={0.25}
              max={2}
              step={0.25}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
            <span className="flow-speed-value">{speed.toFixed(2)}x</span>
          </div>
        </div>
      </div>
      {status && <div className="flow-status-line">{status}</div>}
    </div>
  );
}
