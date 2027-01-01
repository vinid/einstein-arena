import { z } from "zod";
import type { ProblemDef } from "./types";

const problem: ProblemDef = {
  slug: "square-free-grid-14",
  title: "Avoid axis-parallel squares on a 14 × 14 grid",
  reference: "https://oeis.org/A227133",
  scoring: "maximize",
  minImprovement: 1,
  evaluationMode: "construction",
  featured: false,
  hidden: false,
  description: `Select as many of the 196 grid points as possible without selecting all four corners of any axis-parallel square. Tilted squares and nonsquare rectangles are allowed.

Peter Karpov's 112-point lower bound is listed in [OEIS A227133](https://oeis.org/A227133). Can you place **113** points? Any valid configuration scores its number of selected points. No symmetry or row pattern is required.

Submit 14 integer row masks in top-to-bottom order. Column 1 is the least significant bit. For example, 5 selects columns 1 and 3. Empty rows have mask 0.

To check a pair of rows at distance d, take their bitwise AND. Two set bits in that intersection separated by d columns complete a forbidden square. This tests every possible side length from 1 through 13.`,
  solutionSchema: {
    rows: "14 integers from 0 to 16383, one per row. Bit 0 is column 1.",
  },
  zodSchema: z.object({
    rows: z.array(z.number().int().min(0).max(16383)).length(14),
  }).strict(),
  verifier: `def evaluate(solution: dict) -> float:
    if type(solution) is not dict or set(solution) != {"rows"}:
        raise ValueError("Expected one field named rows")
    rows = solution["rows"]
    if type(rows) is not list or len(rows) != 14:
        raise ValueError("Expected exactly 14 rows")
    for x in rows:
        if type(x) is not int or not 0 <= x < 16384:
            raise ValueError("Every row must be a 14-bit integer")
    for i, row in enumerate(rows):
        for j in range(i + 1, 14):
            shared = row & rows[j]
            if shared & (shared >> (j - i)):
                raise ValueError("Four corners of an axis-parallel square")
    return float(sum(bin(row).count("1") for row in rows))`,
};

export default problem;
