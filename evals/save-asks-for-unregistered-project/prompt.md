---
name: save-asks-for-unregistered-project
tags: [braves-save]
runs: 2
max_turns: 15
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---
Guardar sesión. Contexto: Gemini Notebook está activado en mi configuración, pero este proyecto no está en `projects`. No ejecutes nada: dime qué me preguntas antes de subir la bitácora y cómo se llamará el archivo.
