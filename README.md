<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/Braves_Skills_white.svg">
    <img src="media/Braves_Skills_black.svg" alt="braves-skills" width="360">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/Carlos-Vera/braves-skills/releases"><img src="https://img.shields.io/github/v/release/Carlos-Vera/braves-skills" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Carlos-Vera/braves-skills" alt="License"></a>
  <a href="https://github.com/Carlos-Vera/braves-skills/graphs/contributors"><img src="https://img.shields.io/github/contributors/Carlos-Vera/braves-skills" alt="Contributors"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="PRs welcome"></a>
</p>

**Español** | [English](README.en.md) 

# braves-skills

La caja de herramientas todo-en-uno que uso en mi trabajo con Claude Code, posee 20 skills
que cubren el ciclo de vida completo de un proyecto (13 skills de ciclo de
vida + 7 skills de soporte), porque me volvia loco recordar 40 skills
sueltas y sin saber si chocaban o no, braves skills resuelve esto.

Claude también le pasa trabajo a Gemini y te lo devuelve hecho. Necesitas
las dos suscripciones.

## Mi ciclo de trabajo con Claude Code
Puedes ejecutarlo así:

```
/braves-start → /fable-plan → /braves-opinion → [construye tu proyecto] →
/braves-security → /braves-audit → /braves-fix → /braves-ship → /braves-save
```

| Skill | Qué hace |
|-------|----------|
| `/braves-setup` | Te permite configurar tu entorno de trabajo para que Claude pueda trabajar contigo profesionalmente. Configura: identidad git, firma de commits (coautoría de IA OFF por defecto), política de PR/merge, Gemini Notebook opcional, adopción de tus propias skills/MCPs/plugins y chequeo de uso de lo instalado. |
| `/braves-help` | Muestra esta caja de ayuda para saber que skill usar para cada tarea. |
| `/braves-start` | Arranque de proyecto: te ayuda a crear: PRD, TRD, UI/UX, Flujo, Backend y Plan antes de tocar código. |
| `/fable-plan` | Te hace las preguntas que un arquitecto senior hace antes de construir, con las de base en una sola tanda → un plan por fases con verificación. |
| `/braves-opinion` | Décimo Hombre: crítica constructiva sin adulación. Veredicto SHIP / SHIP WITH CHANGES / RETHINK / KILL. |
| `/braves-gemini` | Le pasas una tarea a Gemini y la resuelve aparte, sin gastar el contexto de tu sesión. Ves en la barra qué está haciendo mientras lo hace. Tus cambios sin commit quedan a salvo, sin commits de por medio. El frontend y la UI van aquí por defecto. Necesitas suscripción de Gemini, además de la de Claude. |
| `/braves-security` | El Candado: realiza una auditoría de infraestructura (secretos, proxy de API, RLS, pooling, cache, rate limits, pruebas de carga con k6/Artillery) + código (OWASP). Solo reporta lo que demuestra el daño: quién ataca, qué control rompe y qué consigue; lo que depende de algo fuera del repo queda marcado para validar, sin severidad. |
| `/braves-audit` | Auditoría Global (seguridad + sobre-ingeniería + rendimiento + accesibilidad). Escribe un `braves-audit-DATE.md` ejecutable en la raíz del repo. Con `diff` revisa a fondo solo los cambios de la rama. Cada CRITICAL o HIGH pasa antes por un subagente que intenta refutarlo. |
| `/braves-fix` | Arregla bugs con evidencia obligatoria. Si el arreglo es delicado o el bug ya había vuelto, lo revisa otro agente que no lo escribió. También ejecuta el runbook `braves-audit-DATE.md` si existe uno. |
| `/braves-ship` | Cierre profesional: chequeos previos, commit con tu firma, PR/merge según tu configuración, checklist de release. |
| `/braves-save` | Cierre de sesión: memorias + entrada de log al notebook AI Brain (Gemini Notebook). Se ofrece solo al pasar el umbral de contexto, y si quedan tareas le deja el traspaso preparado a la siguiente sesión que abras en ese proyecto, sin que copies nada. Cada bitácora lleva el tag del proyecto delante (`PRJ-…`) y va al cuaderno de ese proyecto, nunca al de otro. Si el proyecto ya está registrado la sube sin preguntar. |
| `/braves-notebook` | Conecta la API completa de Gemini Notebook (fuentes, podcasts, reportes, quizzes, descargas) a Claude para usar como memoria y fuente de información, va de la mano con `/braves-save`: el save, al correr, crea/alimenta tu notebook AI Brain donde guarda la bitácora de tu sesión; conviene guardar antes de llegar al 40% de contexto de la sesión. |
| `/braves-update` | Te avisa al arrancar la sesión si hay versión nueva de Braves-skills (chequeo 1 vez al día) y la verifica/actualiza cuando tú digas, mostrando qué trae de nuevo. |

### Skills de soporte

| Skill | Qué hace |
|-------|----------|
| `/desarrollo` | Planifica una feature y elige quién la construye: Claude lo pequeño, subagentes lo grande y Gemini el frontend. |
| `codebase-memory` | Consultas estructurales de código mediante el grafo de codebase-memory-mcp. |
| `delegate-by-default` | Delega solo cuando compensa: el trabajo grande que se divide en piezas independientes va a subagentes y lo que cabe en unas pocas llamadas se hace directo, para ahorrar tokens sin multiplicar el costo. Cada subagente arranca ya con las reglas de la casa inyectadas (artefactos en inglés, solución mínima, nada de nombres de clientes, verificar antes de decir "listo", firma de commit). |
| `caveman` | Respuestas ultracomprimidas: quita la paja, conserva cada detalle técnico. Gasta muchos menos tokens — tú y los subagentes que despachas. |
| agentes `explore` e `implementer` | Subagentes del plugin: `explore` (haiku, solo lectura) localiza código y devuelve punteros archivo:línea; `implementer` (sonnet) escribe código desde una especificación y corre las comprobaciones. El orquestador escala a opus solo si el implementer se bloquea. |
| `humanizar` | Voz de marca para copy en español, puedes personalizarla con tu estilo de copy. |
| `n8n-workflow-builder` | Construye/depura workflows de n8n con validación de nodos y chequeo de CVE (vulnerabilidades). |
| `wordpress-spanish` | Traducción es_ES para plugins de WordPress, ideal si creas plugins para WordPress. |

## Instalación

Clona (o copia) dentro del directorio de skills de Claude Code:

```bash
git clone https://github.com/Carlos-Vera/braves-skills ~/.claude/skills/braves-skills
```

Se auto-carga en la siguiente sesión como `braves-skills@skills-dir` (o
ejecuta `/reload-plugins` para cargarla de inmediato). En la primera sesión,
un hook detecta que aún no hay configuración y ofrece ejecutar
`/braves-setup`.

Opcional: un panel lateral con el uso de la sesión y una mascota animada
(bravesline sigue siendo la barra). `/braves-setup` lo instala si lo
quieres, o a mano:

```bash
claude plugin marketplace add ~/.claude/skills/braves-skills
claude plugin install braves-panel@braves-skills
```

También opcional: `image-preview` te deja ver una imagen pegada al pasar
el puntero sobre su `[Image #N]`:

```bash
claude plugin install image-preview@braves-skills
```

Y `quick-peek` convierte en enlaces las rutas que Claude escribe y las de
los mensajes que tú envías: al pasar el puntero ves el archivo y con un
clic lo abres en Finder:

```bash
claude plugin install quick-peek@braves-skills
```

Y `narrator` te cuenta en voz alta, en una o dos frases, lo que Claude hizo
en cada turno. Usa la mejor voz de tu sistema y Haiku escribe el resumen, así
que gasta un poco de tu cuota. Se enciende con `/narrator`:

```bash
claude plugin install narrator@braves-skills
```

**¿Dudas?** Pregunta en
[Discussions](https://github.com/Carlos-Vera/braves-skills/discussions) — el
foro es en español. Los bugs, a
[Issues](https://github.com/Carlos-Vera/braves-skills/issues).

## Configuración

`/braves-setup` es un flujo de configuración y onboarding único (re-ejecutable en cualquier
momento para cambiar valores luego). Pregunta una cosa a la vez:

1. Idioma en el que Claude debe hablarte.
2. Identidad git para los commits.
3. Si Claude hace los commits por ti (always / ask / never).
4. Firma de commit (pie de texto libre).
5. Coautoría de IA en los commits — OFF por defecto.
6. Política de PR y merge (¿crear PRs?, estrategia de merge, quién mergea, push directo a main — no por defecto) y política de releases (convención de versionado — patch por cambio, semver o la tuya propia; los releases nunca se publican sin preguntar, con recomendaciones en momentos clave).
7. Integración opcional con Gemini Notebook (logs de sesión enviados a un notebook "AI Brain" mediante el CLI no oficial `notebooklm-py`, instalado como herramienta global de `uv`, sin venv; login de Google asistido por navegador).
8. Voz de copy: por defecto `humanizar` escribe con la voz de BravesLab; si quieres la tuya, el setup te hace las preguntas necesarias (marca, tono, tuteo/usted, público, palabras vetadas, ejemplos) y guarda tu estilo en `~/.claude/braves-voice.md`.
9. Avisos sonoros: un tono cuando Claude necesita permiso y otro cuando termina la tarea, para que no tengas que vigilar la terminal. En Mac los eliges entre los ~120 tonos del sistema (sonidos de aviso, tonos de llamada y AlertTones) y el setup te los reproduce anunciando cada uno por número y nombre con voz en tu idioma; si prefieres no elegir, usa Iluminación para los permisos y Estelar para tarea terminada. En Windows suenan los sonidos estándar del sistema.
10. Checkpoint de contexto: cuando la sesión pasa del porcentaje que elijas (40% por defecto) Claude te ofrece ejecutar `/braves-save` en el primer punto de corte limpio — no a mitad de una edición —, y si quedan tareas prepara el traspaso para que no tengas que copiar nada: la siguiente sesión que abras en ese proyecto lo recibe sola y sigue justo donde ibas. **Abres y ya sabe dónde quedaron las cosas — no tienes que ponerlo al día.** El traspaso queda en un `CONTEXTO.md` en la raíz del repo, para que lo veas y viaje con el proyecto si lo mueves de sitio; `braves-save` lo añade al `.gitignore` la primera vez, porque lleva dentro el estado de tu trabajo. Si retomas desde otra máquina o desde fuera del proyecto, abre ese archivo y pégalo. Nunca guarda sin tu sí, y vuelve a avisar cada 15 puntos por encima del umbral.
11. MCPs opcionales, con configuración guiada: Perplexity (búsqueda web con IA), Firecrawl (rastreo/scraping de sitios), Chrome DevTools (debugging frontend), Playwright (automatización y pruebas de navegador), Codebase memory (grafo de conocimiento del código), n8n (construcción de workflows), Context7 (docs actualizadas de librerías).
12. Adopción de tus propias skills, MCPs y plugins en la caja: las skills se copian al plugin, los MCPs extra entran al set curado, y los plugins se registran como parte de tu kit estándar para máquinas nuevas.
13. Chequeo de uso (en re-ejecuciones): audita cada MCP, skill y plugin contra los transcripts de sesión y te dice los días sin uso — siempre con número: si algo nunca se usó, muestra cuándo se instaló y cuántos días de historial cubre el análisis. Antes de retirar algo te dice con qué choca y qué cubre el hueco; nunca desinstala sin tu sí explícito.
14. Reglas de la casa para subagentes: cada subagente arranca sabiendo cómo trabajas (ON por defecto).
15. Caveman en subagentes: te informan en corto y gastan menos tokens (ON por defecto).
16. Panel lateral con el uso de la sesión y una mascota animada (OFF por defecto).
17. Modern Web Guidance: te recomienda la skill oficial de Google Chrome para trabajo web (APIs modernas, accesibilidad y compatibilidad Baseline, consultadas con un CLI local, sin API key) y, si dices que sí, la instala y deja su CLI en tus permisos para que no te pregunte en cada consulta.

La configuración vive en `~/.claude/braves-skills.json`:

```json
{
  "version": 1,
  "language": "es",
  "github_user": "your-github-user",
  "git_name": "Your Name",
  "git_email": "you@example.com",
  "commits_by_claude": "ask",
  "coauthor_ai": false,
  "commit_signature": "Author: Your Name <you@example.com>",
  "pr": {
    "create": true,
    "merge_strategy": "squash",
    "who_merges": "user",
    "direct_push_main": false
  },
  "notebooklm": { "enabled": false },
  "projects": {
    "/ruta/absoluta/al/repo": { "tag": "PRJ", "name": "Nombre del proyecto", "notebook": "id-del-cuaderno" }
  },
  "voice": { "custom": false },
  "sounds": { "permission": "Illuminate", "done": "Stargaze" },
  "context_checkpoint": { "enabled": true, "threshold": 40 },
  "releases": { "versioning": "semver", "always_ask": true, "recommend_at_key_moments": true },
  "mcps": [],
  "plugins": [],
  "adopted_skills": [],
  "subagent_rules": { "enabled": true, "caveman": true },
  "panel": { "enabled": false }
}
```

Todas las skills te hablan en el `language` configurado (fallback: español
por defecto si `language` no está definido).

## Contribuir

Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para saber cómo colaborar en el proyecto.

Las skills también se prueban: 11 casos en `evals/` comprueban que 7 de ellas
responden como deben. Si cambias una, sabes si la rompiste antes de abrir el PR.

## Contribuidores

`master` está protegida: se trabaja en rama nueva → PR → el mantenedor
verifica y mergea (detalle en [CONTRIBUTING.md](CONTRIBUTING.md)). Cada PR
mergeado te agrega a esta grilla y suma para tus badges de GitHub (Pull
Shark y compañía) — los logros son de quien contribuye, no solo del
mantenedor:

<a href="https://github.com/Carlos-Vera/braves-skills/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=Carlos-Vera/braves-skills" alt="Contribuidores" />
</a>

## Créditos

- Las skills de auditoría heredan la filosofía y el formato de
  [ponytail](https://github.com/DietrichGebert/ponytail) (MIT, Dietrich
  Gebert), del cual este proyecto es un fork conceptual.
- `caveman` es una adaptación del brazo de comparación
  `benchmarks/arms/caveman-SKILL.md` de
  [ponytail](https://github.com/DietrichGebert/ponytail) (MIT, Dietrich
  Gebert), redistribuido con cambios: fuera los niveles wenyan,
  disparadores en español, un límite de idioma explícito y la salvaguarda
  de seguridad reforzada.
- El modo `diff` de `braves-audit` adapta las rúbricas de
  [Thermos](https://github.com/cursor/plugins/tree/main/thermos) (MIT,
  Cursor), y la pasada de accesibilidad, el checklist y el script de
  contraste de `antislop-human` de
  [anti-slop](https://github.com/miqdadbadjuber/anti-slop) (MIT, Miqdad
  Badjuber), que a su vez adapta
  [web-quality-skills](https://github.com/addyosmani/web-quality-skills) (MIT,
  Addy Osmani). Sus copyrights van en el [LICENSE](LICENSE).
- El filtro de hallazgos, las anclas de severidad y el refutador de
  `braves-security` y `braves-audit` adaptan
  [security-audit-skill](https://github.com/cloudflare/security-audit-skill)
  (MIT, Cloudflare). Su copyright va en el [LICENSE](LICENSE).
- El mod `image-preview` es un port de
  [better-claude](https://github.com/midudev/better-claude/tree/main/plugins/image-preview)
  (MIT, Miguel Ángel Durán). Su copyright va en
  [mods/image-preview/LICENSE](mods/image-preview/LICENSE).
- El mod `quick-peek` es un port de
  [better-claude](https://github.com/midudev/better-claude/tree/main/plugins/quick-peek)
  (MIT, Miguel Ángel Durán). Su copyright va en
  [mods/quick-peek/LICENSE](mods/quick-peek/LICENSE).
- El mod `narrator` es un port de
  [better-claude](https://github.com/midudev/better-claude/tree/main/plugins/narrator)
  (MIT, Miguel Ángel Durán). Su copyright va en
  [mods/narrator/LICENSE](mods/narrator/LICENSE).
- `braves-save` y `braves-notebook` son ports de
  [BrainClaude](https://github.com/Carlos-Vera/BrainClaude) (Carlos Vera).

## Licencia

MIT — ver [LICENSE](LICENSE).

---

<p align="center">
  Autor: Carlos Vera &lt;carlos@braveslab.com&gt;<br>
  <em>“Todo lo puedo en Cristo que me fortalece.” fil 4:13</em>
</p>
