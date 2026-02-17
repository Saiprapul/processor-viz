# Processor Viz

An interactive visual explorer that shows how a processor computes — from electricity and bits all the way up to an ALU, and beyond to real-world chip architecture. Built as a museum-exhibit-style educational tool where signals flow through wires, nodes light up, and you can step through logic like a guided simulation.

## Quick Start

```bash
npm install
npm run dev      # → http://localhost:5173/processor-viz/
npm run test     # Run unit tests (74 tests)
npm run build    # Production build
```

## Concept Ladder

The site is organized into two sections with nine pages total:

### Fundamentals

#### 1. Bits
The foundation. A bit is 0 or 1 — high or low voltage on a wire. Toggle switches and watch signals glow.

#### 2. Gates
Logic gates (AND, OR, XOR, NOT) are the decision-makers. They take bit inputs and produce bit outputs according to boolean logic. Explore truth tables and watch signals propagate through gate symbols.

#### 3. Adders
Gates combine to perform arithmetic. A half adder adds two bits. A full adder handles carry-in. Chain four full adders together and you get a 4-bit ripple carry adder — the same principle used in real processors.

#### 4. ALU (Arithmetic Logic Unit)
The ALU is the computational heart of a processor. It takes two 4-bit inputs, performs the selected operation (ADD, AND, OR, XOR, NOT), and produces an output with status flags. A multiplexer selects which operation's result to output.

### Explore

#### 5. Addition Lab
Type any two numbers and watch the computer add them bit-by-bit. See decimal-to-binary conversion, then step through column-by-column addition with carry propagation — the same "carry the one" you learned in school, but in base 2. Supports both 4-bit (0–15) and 8-bit (0–255) modes.

#### 6. Inside a Chip
Zoom from a complete processor die down to individual transistors across five levels: Chip → Core → ALU → Gates → Transistor. See how billions of transistors are organized, with real-world stats for Apple M-series, NVIDIA H100, AMD EPYC, and more.

#### 7. CPU vs GPU
Side-by-side architecture comparison showing why CPUs have few powerful cores while GPUs have thousands of simple ones. Includes an interactive parallel-vs-sequential race demo, Moore's Law transistor scale visualization, and real-world computing examples (AI training, gaming, smartphones).

#### 8. Program Execution
Watch a program execute as binary — fetch, decode, execute, writeback. Step through real programs ("Add Two Numbers", "Count Down", "Bitwise Ops") and see the program counter advance through memory, the instruction register load, the decoder parse opcodes, and the ALU compute results into registers.

#### 9. Code Journey
Trace the path from Python source code to hardware — every transformation visualized. See how `print("Hello World")` is tokenized, parsed into an AST, compiled to bytecode, executed on the VM stack, handed to the OS runtime, and finally runs on the CPU hardware. Cross-links to ALU and Program Exec pages.

## Features

- **Signal visualization**: Wires glow when carrying a 1, dim when 0. Connection nodes fill with color.
- **Step mode**: Advance signal propagation one stage at a time to see how data flows.
- **Run mode**: Continuous animation at adjustable speed.
- **Inspect on hover**: Hover any wire or node for a tooltip showing its label and current value.
- **Truth tables**: Interactive highlighting shows the current input/output row.
- **Addition walkthrough**: Type numbers, see decimal → binary → column-by-column addition.
- **Chip zoom**: Five-level deep dive from die layout to transistor physics.
- **CPU vs GPU race**: Watch sequential vs parallel processing side by side.
- **Real-world scale**: Modern chip stats and transistor count comparisons.

## Tech Stack

- **Vite** + **React** + **TypeScript**
- **React Router** for navigation
- **SVG** for all circuit diagrams (no canvas libraries)
- **Vitest** for unit tests
- **GitHub Actions** for CI/CD to GitHub Pages

## Project Structure

```
src/
├── sim/            Pure simulation functions (no React)
│   ├── types.ts    Bit, Bus4, result types
│   ├── helpers.ts  Bus conversion utilities
│   ├── gates.ts    AND, OR, XOR, NOT
│   ├── adders.ts   Half adder, full adder, ripple carry
│   ├── alu.ts      4-bit ALU with flags
│   └── addition.ts Step-by-step binary addition process
├── components/     Reusable UI + SVG primitives
│   ├── Wire.tsx    Glowing wire paths
│   ├── Node.tsx    Connection dot nodes
│   ├── GateSymbol.tsx  Gate shape rendering
│   ├── Bus4Input.tsx   4-bit input with toggles + decimal
│   ├── FlowControls.tsx  Step/run/reset controls
│   └── ...
├── hooks/
│   └── useFlowController.ts  Step/run/instant mode
├── pages/          Page layouts
│   ├── BitsPage.tsx
│   ├── GatesPage.tsx
│   ├── AddersPage.tsx      (3 tabs: half/full/ripple carry)
│   ├── ALUPage.tsx
│   ├── AdditionLabPage.tsx (user-driven addition walkthrough)
│   ├── ChipAnatomyPage.tsx (5-level chip zoom)
│   ├── CpuGpuPage.tsx     (architecture comparison + race demo)
│   ├── ProgramPage.tsx    (fetch/decode/execute/writeback cycle)
│   └── CodeJourneyPage.tsx (source code → hardware pipeline)
└── App.tsx         Router + layout
tests/              Unit tests for simulation logic (149 tests)
```

## Deploy

The repo includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that:
1. Runs tests
2. Builds the project
3. Deploys to GitHub Pages

To enable: go to your repo Settings → Pages → Source → GitHub Actions.

## Roadmap

Future extensions to build toward a complete CPU visualization:

- [ ] **Registers** — Visualize D flip-flops and register files
- [ ] **Program Counter** — Step through memory addresses
- [ ] **Fetch / Decode / Execute** — Animate the instruction cycle
- [ ] **Memory** — RAM read/write visualization
- [ ] **NAND/NOR gates** — Universal gate demonstrations
- [ ] **Subtraction** — Two's complement with the existing adder
- [ ] **Comparator** — Build from XOR + zero detection
- [ ] **Barrel shifter** — Shift and rotate operations
- [ ] **Multiplication** — Shift-and-add visualized
- [ ] **Pipeline** — Show instruction-level parallelism

## License

MIT
