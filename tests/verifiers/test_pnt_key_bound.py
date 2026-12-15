"""Keys above the bound would collapse to one float64 divisor; the verifier must refuse them."""
import pathlib
import re

SRC = pathlib.Path(__file__).resolve().parents[2] / "web/src/lib/problems/prime-number-theorem.ts"


def _evaluate():
    code = re.search(r"verifier: `(.*?)`,\n", SRC.read_text(), re.S).group(1)
    ns = {}
    exec(code, ns)
    return ns["evaluate"]


def test_keys_that_collapse_in_float64_are_refused():
    k = 2 ** 53
    try:
        _evaluate()({"partial_function": {str(k): 10.0, str(k + 1): -10.0}})
    except ValueError:
        return
    raise AssertionError("a key above the bound was accepted")


def test_keys_at_the_bound_are_still_evaluated():
    s = _evaluate()({"partial_function": {"2": -1.0, str(10 ** 12): 0.0}})
    assert isinstance(s, float)
