// Entry for "Build the best Rubik's Cube solver, 29 November 2026".
// Two-phase solver (Kociemba / cubejs, MIT - see LICENSE and NOTICE), run
// in two stages per cube: first take the first solution of at most 22 moves
// as a safe fallback, then keep searching with a fixed node budget for a
// shorter one and keep whichever is shorter. Node budgets (not wall clock)
// keep the two graded runs byte-identical. Total budget is ~30M nodes per
// cube, about 15s for 10 cubes on the test machine, well under the 60s limit.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES = 30000000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const first = solve(cube, { maxLength: 22, first: true });
  const best = solve(cube, { maxLength: 22, nodes: NODES, first: false });
  const moves = best.moves && (!first.moves || best.moves.length <= first.moves.length) ? best.moves : first.moves;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
