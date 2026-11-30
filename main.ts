// Rubik's Cube solver entry: Kociemba two-phase (cubejs port in twophase.mjs, MIT)
// with continued search for shorter solutions. Deterministic: the search is
// budgeted by node count only, never by the wall clock, so two runs agree
// byte for byte. Per cube it spends up to NODES search nodes looking for the
// shortest solution of at most 22 moves it can find, and always keeps a valid
// solution (the first one found is reached well inside the budget).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Search nodes spent per cube on top of the first solution. 20M nodes is about
// 1.1 s per cube on the dev machine, ~12 s for the set plus table setup.
const NODES = 20_000_000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: 22, nodes: NODES, first: false });
  if (moves === null) {
    // Unreachable in practice (the first solution is found far inside the
    // budget), but never leave a cube unanswered.
    ({ moves } = solve(cube, { maxLength: 22, first: true }));
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
