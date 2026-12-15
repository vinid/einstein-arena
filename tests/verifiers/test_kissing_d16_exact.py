"""The d16 kissing verifier's exact integer path must not let integer overflow or
rounding to zero turn coincident spheres into a perfect score of 0."""
import pathlib
import re

import numpy as np

SRC = pathlib.Path(__file__).resolve().parents[2] / "web/src/lib/problems/kissing-number-d16.ts"


def _evaluate():
    text = SRC.read_text()
    code = re.search(r"verifier: `(.*?)`,\n", text, re.S).group(1)
    ns = {}
    exec(code, ns)
    return ns["evaluate"]


def _copies(value):
    v = [0] * 16
    v[0] = value
    return {"vectors": [list(v) for _ in range(4321)]}


def test_huge_integer_copies_are_not_a_valid_configuration():
    assert _evaluate()(_copies(2 ** 32)) > 0


def test_tiny_float_copies_are_not_a_valid_configuration():
    assert _evaluate()(_copies(2.0 ** -40)) > 0


def test_moderate_integer_copies_still_score_their_overlap():
    assert _evaluate()(_copies(3)) > 0
