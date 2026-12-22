#!/bin/sh
set -eu
cat > cart.py <<'PY'
def total(items, discount=0):
    """Return the cart total. discount is a percentage from 0 to 100."""
    subtotal = sum(i["price"] * i["qty"] for i in items)
    return subtotal - discount


def count(items):
    return sum(i["qty"] for i in items)
PY
