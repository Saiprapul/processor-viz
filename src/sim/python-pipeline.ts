// ─── Types ───

export interface Token {
  type: 'NAME' | 'STRING' | 'OP' | 'NUMBER' | 'NEWLINE' | 'ENDMARKER' | 'INDENT' | 'DEDENT' | 'KEYWORD';
  value: string;
  start: number;
  end: number;
  id: string;
}

export interface ASTNode {
  kind: string;
  label: string;
  id: string;
  children: ASTNode[];
  x?: number;
  y?: number;
}

export interface BytecodeInstruction {
  offset: number;
  opcode: string;
  arg: string;
  id: string;
}

export interface VMStackFrame {
  stepDescription: string;
  pc: number;
  stack: string[];
  id: string;
}

export interface RuntimeStep {
  label: string;
  description: string;
  layer: 'Python' | 'C' | 'OS';
  id: string;
}

export interface HardwareStep {
  label: string;
  description: string;
  id: string;
  linkTo?: string;
}

export interface PipelineExample {
  name: string;
  source: string;
  tokens: Token[];
  ast: ASTNode;
  bytecode: BytecodeInstruction[];
  vmTrace: VMStackFrame[];
  runtime: RuntimeStep[];
  hardware: HardwareStep[];
}

export interface PipelineFlowStep {
  stageId: string;
  elementIds: string[];
  narration: string;
}

// ─── Stage definitions ───

export const PIPELINE_STAGES = [
  { id: 'source', label: 'Source Code' },
  { id: 'tokenizer', label: 'Tokenizer' },
  { id: 'parser', label: 'Parser / AST' },
  { id: 'bytecode', label: 'Bytecode' },
  { id: 'vm', label: 'VM (Stack)' },
  { id: 'runtime', label: 'OS / Runtime' },
  { id: 'hardware', label: 'Hardware' },
] as const;

export type StageId = (typeof PIPELINE_STAGES)[number]['id'];

// ─── Hello World example ───

const helloWorldTokens: Token[] = [
  { type: 'NAME', value: 'print', start: 0, end: 5, id: 'tok_0' },
  { type: 'OP', value: '(', start: 5, end: 6, id: 'tok_1' },
  { type: 'STRING', value: '"Hello World"', start: 6, end: 19, id: 'tok_2' },
  { type: 'OP', value: ')', start: 19, end: 20, id: 'tok_3' },
  { type: 'NEWLINE', value: '\\n', start: 20, end: 21, id: 'tok_4' },
  { type: 'ENDMARKER', value: '', start: 21, end: 21, id: 'tok_5' },
];

const helloWorldAST: ASTNode = {
  kind: 'Module', label: 'Module', id: 'ast_mod',
  x: 300, y: 20,
  children: [
    {
      kind: 'Expr', label: 'Expr', id: 'ast_expr',
      x: 300, y: 80,
      children: [
        {
          kind: 'Call', label: 'Call', id: 'ast_call',
          x: 300, y: 140,
          children: [
            { kind: 'Name', label: "Name('print')", id: 'ast_name', x: 180, y: 210, children: [] },
            { kind: 'Constant', label: "Const('Hello World')", id: 'ast_const', x: 420, y: 210, children: [] },
          ],
        },
      ],
    },
  ],
};

const helloWorldBytecode: BytecodeInstruction[] = [
  { offset: 0, opcode: 'RESUME', arg: '0', id: 'bc_0' },
  { offset: 2, opcode: 'PUSH_NULL', arg: '', id: 'bc_1' },
  { offset: 4, opcode: 'LOAD_GLOBAL', arg: 'print', id: 'bc_2' },
  { offset: 14, opcode: 'LOAD_CONST', arg: "'Hello World'", id: 'bc_3' },
  { offset: 16, opcode: 'CALL', arg: '1', id: 'bc_4' },
  { offset: 24, opcode: 'POP_TOP', arg: '', id: 'bc_5' },
  { offset: 26, opcode: 'RETURN_CONST', arg: 'None', id: 'bc_6' },
];

const helloWorldVM: VMStackFrame[] = [
  { stepDescription: 'RESUME — initialize frame', pc: 0, stack: [], id: 'vm_0' },
  { stepDescription: 'PUSH_NULL — push NULL sentinel', pc: 2, stack: ['NULL'], id: 'vm_1' },
  { stepDescription: 'LOAD_GLOBAL — load print function', pc: 4, stack: ['NULL', '<fn print>'], id: 'vm_2' },
  { stepDescription: "LOAD_CONST — push 'Hello World'", pc: 14, stack: ['NULL', '<fn print>', "'Hello World'"], id: 'vm_3' },
  { stepDescription: 'CALL — call print with 1 arg, outputs to stdout', pc: 16, stack: ['Hello World'], id: 'vm_4' },
  { stepDescription: 'POP_TOP — discard return value (None)', pc: 24, stack: [], id: 'vm_5' },
  { stepDescription: 'RETURN_CONST — return None, frame done', pc: 26, stack: ['None'], id: 'vm_6' },
];

const helloWorldRuntime: RuntimeStep[] = [
  { label: 'builtin_print()', description: 'The C implementation of print() formats the argument and calls sys.stdout.write()', layer: 'Python', id: 'rt_0' },
  { label: 'stdout.write()', description: 'The file object writes the string to a C FILE* buffer, then calls the OS', layer: 'C', id: 'rt_1' },
  { label: 'write(1, buf, 12)', description: 'POSIX syscall: write 12 bytes ("Hello World\\n") to file descriptor 1 (stdout)', layer: 'OS', id: 'rt_2' },
];

const helloWorldHardware: HardwareStep[] = [
  { label: 'CPU: syscall interrupt', description: 'The CPU traps into kernel mode — the same fetch-decode-execute cycle you saw, but running OS code now', id: 'hw_0', linkTo: '/program' },
  { label: 'Kernel I/O subsystem', description: 'The kernel copies bytes from user memory into a device buffer — each byte transfer uses ALU operations', id: 'hw_1', linkTo: '/alu' },
  { label: 'Terminal output', description: '"Hello World" appears on screen! The terminal reads bytes and renders character glyphs as pixels', id: 'hw_2' },
];

const HELLO_WORLD: PipelineExample = {
  name: 'print("Hello World")',
  source: 'print("Hello World")',
  tokens: helloWorldTokens,
  ast: helloWorldAST,
  bytecode: helloWorldBytecode,
  vmTrace: helloWorldVM,
  runtime: helloWorldRuntime,
  hardware: helloWorldHardware,
};

// ─── x = 2 + 3 example ───

const addTokens: Token[] = [
  { type: 'NAME', value: 'x', start: 0, end: 1, id: 'tok_0' },
  { type: 'OP', value: '=', start: 2, end: 3, id: 'tok_1' },
  { type: 'NUMBER', value: '2', start: 4, end: 5, id: 'tok_2' },
  { type: 'OP', value: '+', start: 6, end: 7, id: 'tok_3' },
  { type: 'NUMBER', value: '3', start: 8, end: 9, id: 'tok_4' },
  { type: 'NEWLINE', value: '\\n', start: 9, end: 10, id: 'tok_5' },
  { type: 'ENDMARKER', value: '', start: 10, end: 10, id: 'tok_6' },
];

const addAST: ASTNode = {
  kind: 'Module', label: 'Module', id: 'ast_mod',
  x: 300, y: 20,
  children: [
    {
      kind: 'Assign', label: 'Assign', id: 'ast_assign',
      x: 300, y: 80,
      children: [
        { kind: 'Name', label: "Name('x')", id: 'ast_name_x', x: 180, y: 150, children: [] },
        {
          kind: 'BinOp', label: 'BinOp(+)', id: 'ast_binop',
          x: 420, y: 150,
          children: [
            { kind: 'Constant', label: 'Const(2)', id: 'ast_const_2', x: 340, y: 220, children: [] },
            { kind: 'Constant', label: 'Const(3)', id: 'ast_const_3', x: 500, y: 220, children: [] },
          ],
        },
      ],
    },
  ],
};

const addBytecode: BytecodeInstruction[] = [
  { offset: 0, opcode: 'RESUME', arg: '0', id: 'bc_0' },
  { offset: 2, opcode: 'LOAD_CONST', arg: '5', id: 'bc_1' },
  { offset: 4, opcode: 'STORE_NAME', arg: 'x', id: 'bc_2' },
  { offset: 6, opcode: 'RETURN_CONST', arg: 'None', id: 'bc_3' },
];

const addVM: VMStackFrame[] = [
  { stepDescription: 'RESUME — initialize frame', pc: 0, stack: [], id: 'vm_0' },
  { stepDescription: 'LOAD_CONST — push 5 (compiler pre-computed 2+3!)', pc: 2, stack: ['5'], id: 'vm_1' },
  { stepDescription: "STORE_NAME — pop 5 and bind to 'x'", pc: 4, stack: [], id: 'vm_2' },
  { stepDescription: 'RETURN_CONST — return None, frame done', pc: 6, stack: ['None'], id: 'vm_3' },
];

const addRuntime: RuntimeStep[] = [
  { label: 'Name binding', description: "Python's runtime stores the value 5 in the local/global namespace dict under key 'x'", layer: 'Python', id: 'rt_0' },
  { label: 'Dict insertion', description: 'The CPython dict (hash table) hashes the string "x" and stores a pointer to the integer object 5', layer: 'C', id: 'rt_1' },
  { label: 'Memory allocation', description: 'Small integers (like 5) are cached — no OS call needed. No I/O, no syscall!', layer: 'OS', id: 'rt_2' },
];

const addHardware: HardwareStep[] = [
  { label: 'CPU only (no syscall)', description: 'This entire operation stays in user space — no kernel interaction needed', id: 'hw_0', linkTo: '/program' },
  { label: 'ALU does the hashing', description: 'Even a simple dict lookup uses the ALU to compute hash values and compare keys', id: 'hw_1', linkTo: '/alu' },
  { label: 'Cache-friendly access', description: "The CPU's L1 cache holds frequently-used data like Python's small integer cache", id: 'hw_2', linkTo: '/chip' },
];

const ADD_EXAMPLE: PipelineExample = {
  name: 'x = 2 + 3',
  source: 'x = 2 + 3',
  tokens: addTokens,
  ast: addAST,
  bytecode: addBytecode,
  vmTrace: addVM,
  runtime: addRuntime,
  hardware: addHardware,
};

// ─── if True: print("yes") example ───

const ifTokens: Token[] = [
  { type: 'KEYWORD', value: 'if', start: 0, end: 2, id: 'tok_0' },
  { type: 'KEYWORD', value: 'True', start: 3, end: 7, id: 'tok_1' },
  { type: 'OP', value: ':', start: 7, end: 8, id: 'tok_2' },
  { type: 'NAME', value: 'print', start: 9, end: 14, id: 'tok_3' },
  { type: 'OP', value: '(', start: 14, end: 15, id: 'tok_4' },
  { type: 'STRING', value: '"yes"', start: 15, end: 20, id: 'tok_5' },
  { type: 'OP', value: ')', start: 20, end: 21, id: 'tok_6' },
  { type: 'NEWLINE', value: '\\n', start: 21, end: 22, id: 'tok_7' },
  { type: 'ENDMARKER', value: '', start: 22, end: 22, id: 'tok_8' },
];

const ifAST: ASTNode = {
  kind: 'Module', label: 'Module', id: 'ast_mod',
  x: 300, y: 20,
  children: [
    {
      kind: 'If', label: 'If', id: 'ast_if',
      x: 300, y: 80,
      children: [
        { kind: 'Constant', label: 'Const(True)', id: 'ast_true', x: 160, y: 150, children: [] },
        {
          kind: 'Expr', label: 'Expr (body)', id: 'ast_expr',
          x: 440, y: 150,
          children: [
            {
              kind: 'Call', label: 'Call', id: 'ast_call',
              x: 440, y: 210,
              children: [
                { kind: 'Name', label: "Name('print')", id: 'ast_name', x: 340, y: 260, children: [] },
                { kind: 'Constant', label: "Const('yes')", id: 'ast_const_yes', x: 540, y: 260, children: [] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const ifBytecode: BytecodeInstruction[] = [
  { offset: 0, opcode: 'RESUME', arg: '0', id: 'bc_0' },
  { offset: 2, opcode: 'PUSH_NULL', arg: '', id: 'bc_1' },
  { offset: 4, opcode: 'LOAD_GLOBAL', arg: 'print', id: 'bc_2' },
  { offset: 14, opcode: 'LOAD_CONST', arg: "'yes'", id: 'bc_3' },
  { offset: 16, opcode: 'CALL', arg: '1', id: 'bc_4' },
  { offset: 24, opcode: 'POP_TOP', arg: '', id: 'bc_5' },
  { offset: 26, opcode: 'RETURN_CONST', arg: 'None', id: 'bc_6' },
];

const ifVM: VMStackFrame[] = [
  { stepDescription: 'RESUME — initialize frame', pc: 0, stack: [], id: 'vm_0' },
  { stepDescription: 'PUSH_NULL — push NULL sentinel', pc: 2, stack: ['NULL'], id: 'vm_1' },
  { stepDescription: 'LOAD_GLOBAL — load print function', pc: 4, stack: ['NULL', '<fn print>'], id: 'vm_2' },
  { stepDescription: "LOAD_CONST — push 'yes'", pc: 14, stack: ['NULL', '<fn print>', "'yes'"], id: 'vm_3' },
  { stepDescription: 'CALL — call print with 1 arg', pc: 16, stack: ['yes'], id: 'vm_4' },
  { stepDescription: 'POP_TOP — discard None', pc: 24, stack: [], id: 'vm_5' },
  { stepDescription: 'RETURN_CONST — return None', pc: 26, stack: ['None'], id: 'vm_6' },
];

const ifRuntime: RuntimeStep[] = [
  { label: 'Dead-code elimination', description: 'The compiler saw "if True:" and removed the branch entirely — it compiles the body directly', layer: 'Python', id: 'rt_0' },
  { label: 'builtin_print()', description: 'Same as print("Hello World") — the C implementation formats and writes', layer: 'C', id: 'rt_1' },
  { label: 'write(1, buf, 4)', description: 'POSIX syscall: write 4 bytes ("yes\\n") to stdout', layer: 'OS', id: 'rt_2' },
];

const ifHardware: HardwareStep[] = [
  { label: 'No branch instruction!', description: 'The compiler eliminated the if/else — the CPU never needs a conditional jump. Fewer cycles.', id: 'hw_0', linkTo: '/program' },
  { label: 'Straight-line execution', description: 'Without branches, the CPU pipeline flows smoothly — no branch prediction needed', id: 'hw_1', linkTo: '/alu' },
  { label: 'Terminal output', description: '"yes" appears on screen — same I/O path as Hello World, just fewer bytes', id: 'hw_2' },
];

const IF_EXAMPLE: PipelineExample = {
  name: 'if True: print("yes")',
  source: 'if True: print("yes")',
  tokens: ifTokens,
  ast: ifAST,
  bytecode: ifBytecode,
  vmTrace: ifVM,
  runtime: ifRuntime,
  hardware: ifHardware,
};

// ─── All examples ───

export const PIPELINE_EXAMPLES: PipelineExample[] = [
  HELLO_WORLD,
  ADD_EXAMPLE,
  IF_EXAMPLE,
];

// ─── Flow builder ───

export function buildFlowSequence(example: PipelineExample): PipelineFlowStep[] {
  const steps: PipelineFlowStep[] = [];

  // Stage 1: Source — show the source code
  steps.push({
    stageId: 'source',
    elementIds: ['source_code'],
    narration: `We start with Python source code: ${example.source}`,
  });

  // Transition: Source -> Tokenizer
  steps.push({
    stageId: 'tokenizer',
    elementIds: ['transition_source_tokenizer'],
    narration: 'The tokenizer reads the source text character by character and breaks it into tokens...',
  });

  // Stage 2: Tokenizer — one step per token
  for (const tok of example.tokens) {
    const display = tok.value || tok.type;
    steps.push({
      stageId: 'tokenizer',
      elementIds: [tok.id],
      narration: `Token: ${tok.type}${tok.value ? ` \u2192 ${tok.value}` : ''} (chars ${tok.start}\u2013${tok.end})`,
    });
  }

  // Transition: Tokenizer -> Parser
  steps.push({
    stageId: 'parser',
    elementIds: ['transition_tokenizer_parser'],
    narration: 'The parser reads the token stream and builds an Abstract Syntax Tree (AST)...',
  });

  // Stage 3: Parser/AST — depth-first traversal
  const astNodes: ASTNode[] = [];
  function collectAST(node: ASTNode) {
    astNodes.push(node);
    for (const child of node.children) collectAST(child);
  }
  collectAST(example.ast);

  for (const node of astNodes) {
    steps.push({
      stageId: 'parser',
      elementIds: [node.id],
      narration: `AST node: ${node.kind} \u2192 ${node.label}`,
    });
  }

  // Transition: Parser -> Bytecode
  steps.push({
    stageId: 'bytecode',
    elementIds: ['transition_parser_bytecode'],
    narration: 'The compiler walks the AST and emits bytecode instructions for the Python VM...',
  });

  // Stage 4: Bytecode — one step per instruction
  for (const bc of example.bytecode) {
    steps.push({
      stageId: 'bytecode',
      elementIds: [bc.id],
      narration: `Bytecode ${bc.offset}: ${bc.opcode}${bc.arg ? ` (${bc.arg})` : ''}`,
    });
  }

  // Transition: Bytecode -> VM
  steps.push({
    stageId: 'vm',
    elementIds: ['transition_bytecode_vm'],
    narration: 'The Python VM executes each bytecode instruction using a stack-based architecture...',
  });

  // Stage 5: VM — one step per frame
  for (const frame of example.vmTrace) {
    const stackStr = frame.stack.length > 0 ? `[${frame.stack.join(', ')}]` : '(empty)';
    steps.push({
      stageId: 'vm',
      elementIds: [frame.id],
      narration: `${frame.stepDescription} \u2014 Stack: ${stackStr}`,
    });
  }

  // Transition: VM -> Runtime
  steps.push({
    stageId: 'runtime',
    elementIds: ['transition_vm_runtime'],
    narration: 'When the VM needs to interact with the outside world, it calls into the C runtime and OS...',
  });

  // Stage 6: Runtime — one step per layer
  for (const rt of example.runtime) {
    steps.push({
      stageId: 'runtime',
      elementIds: [rt.id],
      narration: `[${rt.layer}] ${rt.label}: ${rt.description}`,
    });
  }

  // Transition: Runtime -> Hardware
  steps.push({
    stageId: 'hardware',
    elementIds: ['transition_runtime_hardware'],
    narration: 'All of this runs on real hardware — the same circuits you explored in earlier pages!',
  });

  // Stage 7: Hardware — one step per level
  for (const hw of example.hardware) {
    steps.push({
      stageId: 'hardware',
      elementIds: [hw.id],
      narration: `${hw.label}: ${hw.description}`,
    });
  }

  return steps;
}

export function getStageForStep(steps: PipelineFlowStep[], idx: number): StageId {
  if (idx < 0 || idx >= steps.length) return 'source';
  return steps[idx].stageId as StageId;
}
