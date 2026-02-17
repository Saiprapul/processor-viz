import { describe, it, expect } from 'vitest';
import {
  PIPELINE_EXAMPLES,
  PIPELINE_STAGES,
  buildFlowSequence,
  getStageForStep,
} from '../src/sim/python-pipeline';
import type { PipelineExample, PipelineFlowStep } from '../src/sim/python-pipeline';

// ─── Data integrity ───

describe('PIPELINE_EXAMPLES data integrity', () => {
  it('has 3 examples', () => {
    expect(PIPELINE_EXAMPLES.length).toBe(3);
  });

  for (const example of PIPELINE_EXAMPLES) {
    describe(`"${example.name}"`, () => {
      it('has non-empty tokens with valid ids', () => {
        expect(example.tokens.length).toBeGreaterThan(0);
        for (const tok of example.tokens) {
          expect(tok.id).toBeTruthy();
          expect(tok.type).toBeTruthy();
          expect(tok.start).toBeGreaterThanOrEqual(0);
          expect(tok.end).toBeGreaterThanOrEqual(tok.start);
        }
      });

      it('has valid AST with Module root', () => {
        expect(example.ast.kind).toBe('Module');
        expect(example.ast.id).toBeTruthy();
        expect(example.ast.children.length).toBeGreaterThan(0);
      });

      it('all AST nodes have ids and children arrays', () => {
        function checkNode(node: { id: string; children: { id: string; children: any[] }[] }) {
          expect(node.id).toBeTruthy();
          expect(Array.isArray(node.children)).toBe(true);
          for (const child of node.children) checkNode(child);
        }
        checkNode(example.ast);
      });

      it('has non-empty bytecode with valid ids', () => {
        expect(example.bytecode.length).toBeGreaterThan(0);
        for (const bc of example.bytecode) {
          expect(bc.id).toBeTruthy();
          expect(bc.opcode).toBeTruthy();
          expect(bc.offset).toBeGreaterThanOrEqual(0);
        }
      });

      it('has valid VM trace', () => {
        expect(example.vmTrace.length).toBeGreaterThan(0);
        // First frame starts with empty stack
        expect(example.vmTrace[0].stack).toEqual([]);
        for (const frame of example.vmTrace) {
          expect(frame.id).toBeTruthy();
          expect(frame.pc).toBeGreaterThanOrEqual(0);
          expect(frame.stepDescription).toBeTruthy();
          expect(Array.isArray(frame.stack)).toBe(true);
        }
      });

      it('has non-empty runtime steps', () => {
        expect(example.runtime.length).toBeGreaterThan(0);
        for (const rt of example.runtime) {
          expect(rt.id).toBeTruthy();
          expect(rt.label).toBeTruthy();
          expect(rt.description).toBeTruthy();
          expect(['Python', 'C', 'OS']).toContain(rt.layer);
        }
      });

      it('has non-empty hardware steps', () => {
        expect(example.hardware.length).toBeGreaterThan(0);
        for (const hw of example.hardware) {
          expect(hw.id).toBeTruthy();
          expect(hw.label).toBeTruthy();
          expect(hw.description).toBeTruthy();
        }
      });
    });
  }
});

// ─── buildFlowSequence ───

describe('buildFlowSequence', () => {
  it('returns non-empty sequence for each example', () => {
    for (const example of PIPELINE_EXAMPLES) {
      const steps = buildFlowSequence(example);
      expect(steps.length).toBeGreaterThan(0);
    }
  });

  it('Hello World has expected step count', () => {
    const steps = buildFlowSequence(PIPELINE_EXAMPLES[0]);
    // 1 source + 1 transition + 6 tokens + 1 transition + 5 AST nodes + 1 transition
    // + 7 bytecode + 1 transition + 7 VM + 1 transition + 3 runtime + 1 transition + 3 hardware
    // = 1 + 1 + 6 + 1 + 5 + 1 + 7 + 1 + 7 + 1 + 3 + 1 + 3 = 38
    expect(steps.length).toBe(38);
  });

  it('x = 2 + 3 has expected step count', () => {
    const steps = buildFlowSequence(PIPELINE_EXAMPLES[1]);
    // 1 + 1 + 7 tokens + 1 + 6 AST + 1 + 4 bc + 1 + 4 vm + 1 + 3 rt + 1 + 3 hw
    // = 1 + 1 + 7 + 1 + 6 + 1 + 4 + 1 + 4 + 1 + 3 + 1 + 3 = 34
    expect(steps.length).toBe(34);
  });

  it('all 7 stages are represented in flow sequence', () => {
    for (const example of PIPELINE_EXAMPLES) {
      const steps = buildFlowSequence(example);
      const stageIds = new Set(steps.map((s) => s.stageId));
      for (const stage of PIPELINE_STAGES) {
        expect(stageIds.has(stage.id)).toBe(true);
      }
    }
  });

  it('every step has narration', () => {
    for (const example of PIPELINE_EXAMPLES) {
      const steps = buildFlowSequence(example);
      for (const step of steps) {
        expect(step.narration).toBeTruthy();
      }
    }
  });

  it('every step has non-empty elementIds', () => {
    for (const example of PIPELINE_EXAMPLES) {
      const steps = buildFlowSequence(example);
      for (const step of steps) {
        expect(step.elementIds.length).toBeGreaterThan(0);
      }
    }
  });
});

// ─── getStageForStep ───

describe('getStageForStep', () => {
  const steps = buildFlowSequence(PIPELINE_EXAMPLES[0]);

  it('first step is source', () => {
    expect(getStageForStep(steps, 0)).toBe('source');
  });

  it('returns source for negative index', () => {
    expect(getStageForStep(steps, -1)).toBe('source');
  });

  it('returns source for out-of-bounds index', () => {
    expect(getStageForStep(steps, 999)).toBe('source');
  });

  it('last step is hardware', () => {
    expect(getStageForStep(steps, steps.length - 1)).toBe('hardware');
  });

  it('stage transitions happen correctly', () => {
    // Verify stage boundaries by checking stage changes
    let prevStage = steps[0].stageId;
    const transitions: string[] = [prevStage];
    for (let i = 1; i < steps.length; i++) {
      const stage = getStageForStep(steps, i);
      if (stage !== prevStage) {
        transitions.push(stage);
        prevStage = stage;
      }
    }
    // Should see all 7 stages in order (minus source which only appears once at start,
    // then tokenizer transition appears as tokenizer)
    expect(transitions).toEqual([
      'source', 'tokenizer', 'parser', 'bytecode', 'vm', 'runtime', 'hardware',
    ]);
  });
});
