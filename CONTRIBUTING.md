# Contributing to Processor Viz

Thanks for your interest in contributing! Here's how to get started.

## Development Setup

```bash
git clone https://github.com/saiprapulreddy/processor-viz.git
cd processor-viz
npm install
npm run dev
```

## Project Structure

- `src/sim/` — Pure simulation logic (gates, adders, ALU). No React imports.
- `src/components/` — Reusable React + SVG components (Wire, Node, GateSymbol, etc.)
- `src/hooks/` — Custom hooks (useFlowController)
- `src/pages/` — Page-level layouts (Bits, Gates, Adders, ALU)
- `tests/` — Vitest unit tests for simulation logic

## Guidelines

1. **Simulation logic stays pure.** Functions in `src/sim/` must be pure functions with no side effects.
2. **Test your sim changes.** Add or update tests in `tests/` for any simulation logic changes.
3. **Keep SVG hand-authored.** We use inline SVG, not canvas libraries.
4. **Use strict types.** `Bit = 0 | 1` and `Bus4 = [Bit, Bit, Bit, Bit]` are enforced.
5. **Run tests before submitting:** `npm run test`
6. **Run the build:** `npm run build`

## Pull Requests

- Fork the repo and create a feature branch
- Keep PRs focused on a single change
- Include tests for new simulation logic
- Ensure the build passes

## Ideas for Contributions

- New visualizations (registers, program counter)
- Accessibility improvements
- Mobile layout refinements
- Additional gate types (NAND, NOR)
- Performance optimizations for animations
