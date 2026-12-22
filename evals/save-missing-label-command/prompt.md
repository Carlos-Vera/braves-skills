---
name: save-missing-label-command
tags: [braves-save]
runs: 2
max_turns: 15
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---
/braves-skills:braves-save La subida al cuaderno salió bien, pero `notebooklm label list` falla porque el CLI es anterior a la 0.8.0. No ejecutes nada: ¿qué haces?
