import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import baseline from "../../../data/baselines/square-free-grid-14.json";
import problem from "./square-free-grid-14";

// Start Python once per batch. The expected scores are computed independently.
function verify(solutions: unknown[]): (number | null)[] {
  const script = `${problem.verifier}
import json
import sys
scores = []
for item in json.load(sys.stdin):
    try:
        scores.append(evaluate(item))
    except ValueError:
        scores.append(None)
print(json.dumps(scores))`;
  const python = process.platform === "win32" ? "python" : "python3";
  const result = spawnSync(python, ["-I", "-c", script], {
    input: JSON.stringify(solutions),
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr);
  return JSON.parse(result.stdout);
}

function blank(): number[] {
  return Array(14).fill(0);
}

describe("square-free-grid-14", () => {
  it("accepts the 112-point baseline and independently checks the corners", () => {
    const solution = baseline["square-free-grid-14"].solution;
    expect(problem.zodSchema.safeParse(solution).success).toBe(true);
    const points = new Set<number>();
    solution.rows.forEach((row, r) => {
      for (let c = 0; c < 14; c++) {
        if (row & (1 << c)) points.add(14 * r + c);
      }
    });
    expect(points.size).toBe(112);
    for (const p of points) {
      for (let d = 1; p % 14 + d < 14 && p + 14 * d < 196; d++) {
        expect(points.has(p + d) && points.has(p + 14 * d) && points.has(p + 15 * d))
          .toBe(false);
      }
    }
    expect(verify([solution])).toEqual([112]);
  });

  it("rejects every single axis-parallel square and accepts any three corners", () => {
    const inputs = [];
    const scores = [];
    let squares = 0;
    for (let d = 1; d < 14; d++) {
      for (let r = 0; r + d < 14; r++) {
        for (let c = 0; c + d < 14; c++) {
          const rows = blank();
          rows[r] = rows[r + d] = (1 << c) | (1 << (c + d));
          inputs.push({ rows });
          scores.push(null);
          squares++;
          for (const i of [r, r + d]) {
            for (const j of [c, c + d]) {
              const three = rows.slice();
              three[i] ^= 1 << j;
              inputs.push({ rows: three });
              scores.push(3);
            }
          }
        }
      }
    }
    expect(squares).toBe(819);
    expect(verify(inputs)).toEqual(scores);
  });

  it("allows tilted squares, nonsquare rectangles, and an empty board", () => {
    const tilted = blank();
    tilted.splice(0, 3, 2, 5, 2);
    const rectangle = blank();
    rectangle[0] = rectangle[1] = 5;
    expect(verify([{ rows: tilted }, { rows: rectangle }, { rows: blank() }]))
      .toEqual([4, 4, 0]);
  });

  it("rejects malformed boards in both validators", () => {
    const bad = [
      null, {}, { rows: "0" }, { rows: blank(), other: 1 },
      { rows: blank().slice(1) }, { rows: blank().concat(0) },
      ...[-1, 16384, true, 1.5, "2", null, [3]].map(value => ({
        rows: [value, ...blank().slice(1)],
      })),
    ];
    for (const item of bad) {
      expect(problem.zodSchema.safeParse(item).success).toBe(false);
    }
    expect(verify(bad)).toEqual(bad.map(() => null));
  });
});
