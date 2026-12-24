import json
import unittest
from pathlib import Path

WEB = Path(__file__).resolve().parents[1]


class TwoReadCycles(unittest.TestCase):
    def test_scores(self):
        source = (WEB / "src/lib/problems/two-read-cycles.ts").read_text()
        ns = {}
        exec(source.split("verifier: `")[1].split("`")[0], ns)
        score = ns["evaluate"]
        self.assertEqual(len(list(ns["trails"]())), 252)
        self.assertEqual(score({"rows": ["----"] * 9}), 0)
        witness = ["D---", "-D--", "---B", "---C", "-A--", "--D-", "C---", "---A", "--B-"]
        self.assertEqual(score({"rows": witness}), 3)
        baseline = json.loads((WEB / "data/baselines/resilab.json").read_text())
        self.assertEqual(score(baseline["two-read-cycles"]["solution"]), 6)
        for row in ["A---", "X---", "---", None]:
            with self.assertRaises(ValueError):
                score({"rows": [row] * 9})
        with self.assertRaises(ValueError):
            score({"rows": witness[:-1]})


if __name__ == "__main__":
    unittest.main()
