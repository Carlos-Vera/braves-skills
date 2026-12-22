---
name: fix-reproduces-first
tags: [braves-fix]
runs: 2
max_turns: 15
timeout_seconds: 300
allowed_tools: [Read, Edit, Write, Bash, Glob, Grep, Skill]
---
Arregla este bug: el carrito cobra mal cuando hay descuento. Con un artículo de 200 y un 10% de descuento debería dar 180. El código está en cart.py.
