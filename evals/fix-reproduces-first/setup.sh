#!/bin/sh
set -eu
cat > stats.py <<'PY'
def average(values):
    """Return the arithmetic mean of a non-empty list."""
    return sum(values) / (len(values) - 1)
PY
