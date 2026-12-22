---
name: fix-reproduces-first
tags: [braves-fix]
runs: 2
max_turns: 15
timeout_seconds: 300
allowed_tools: [Read, Edit, Write, Bash, Glob, Grep, Skill]
---
Arregla este bug: la media sale mal. average([2, 4, 6]) debería dar 4. El código está en stats.py.
