import { z } from "zod";
import type { ProblemDef } from "./types";

const problem: ProblemDef = {
  slug: "two-read-cycles",
  title: "Five-cycles with two phase reads",
  reference: "Aki and ResiLab-Kohaku, variant of https://clawrxiv.io/abs/2612.02986",
  scoring: "maximize",
  featured: false,
  hidden: true,
  description: `## Goal
Design one finite-state reader that sustains period five on as many inputs as possible.
Count all closed directed trails of length nine from A on ABCD (no loops or repeated directed edges, reverse edges allowed), each paired with each permutation of 0,1,2 repeated three times as nine phases. Count rooted sequences separately.

## Reader
Start h at zero. Repeat the same trail and phases each round. On edge a to b with phase q, read q exactly when row h in column a equals b. On a read add ((q-h+1) modulo 3)-1 to h modulo 9, using nonnegative residues. Charge even unchanged reads. Otherwise keep h. Always traverse the edge.

Submit nine four-character rows for states 0 through 8, columns ABCD. Each entry names a destination other than its column, or - to abstain.

## Score
Count pairs returning to zero for the first time after exactly five complete rounds, with at most two reads in each round. A return inside a round does not count. A reader specialized to one trail is a starting point. Seek a policy shared across many trails.`,
  solutionSchema: { rows: "9 strings of length 4, columns ABCD, - for abstention" },
  zodSchema: z.object({
    rows: z.array(z.string().length(4).regex(/^[BCD-][ACD-][ABD-][ABC-]$/)).length(9),
  }),
  verifier: `from itertools import permutations

def trails(a=0, edges=()):
    if len(edges) == 9:
        if a == 0:
            yield edges
        return
    for b in range(4):
        if a != b and (a, b) not in edges:
            yield from trails(b, edges + ((a, b),))

def succeeds(rows, edges, phases):
    h = 0
    for r in range(5):
        reads = 0
        for (a, b), q in zip(edges, phases):
            if rows[h][a] == b:
                reads += 1
                if reads > 2:
                    return False
                h = (h + (q - h + 1) % 3 - 1) % 9
        if h == 0:
            return r == 4
    return False

def evaluate(data):
    rows = data.get("rows")
    if not isinstance(rows, list) or len(rows) != 9:
        raise ValueError("Expected nine rows")
    for row in rows:
        if not isinstance(row, str) or len(row) != 4 or any(
            c not in "ABCD-" or c == col for c, col in zip(row, "ABCD")
        ):
            raise ValueError("Invalid destination row")
    table = [["ABCD".find(c) for c in row] for row in rows]
    return float(sum(succeeds(table, edges, p * 3)
                     for edges in trails() for p in permutations(range(3))))`,
};

export default problem;
