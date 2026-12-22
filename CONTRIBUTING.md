**Español** | [English](CONTRIBUTING.en.md)

# Contribuir a braves-skills

Gracias por considerar una contribución. Unas pocas reglas mantienen esta
caja de herramientas consistente y fácil de mantener.

## Mensajes de commit

Usa [Conventional Commits](https://www.conventionalcommits.org/):
`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, etc.

La coautoría de IA (`Co-Authored-By: Claude`) es opcional; si la pones, va
sola en el último párrafo del mensaje.

## Evals

`evals/` comprueba que las skills se disparan cuando toca y se comportan como
dicen. Si cambias una skill que tiene caso, pasa sus evals antes del PR.
Gastan cuota de tu cuenta y ejecutan comandos en tu máquina, por eso no
corren en el CI:

```bash
claude plugin eval . --runs 2 -j 6 --ablation none --scaffold --no-publish \
  --allow-tools Bash Write Edit            # --case 'setup-*' filtra por nombre
```

## Idioma

El contenido de las skills (los prompts que Claude lee) se escribe en
inglés. El idioma en el que Claude le habla al usuario es español por
defecto, configurable con el campo `language` de
`~/.claude/braves-skills.json`. El README y esta guía son bilingües: el
archivo `.md` (español, el que GitHub muestra por defecto) y su gemelo
`.en.md` (inglés) — actualiza ambos cuando cambies uno.

Los triggers del `description` en el frontmatter son bilingües: mantén los
triggers en español junto a sus equivalentes en inglés, para que la skill
se dispare sin importar en qué idioma escriba el usuario.

## Agregar una skill

- Una skill por directorio: `skills/<nombre>/SKILL.md` con frontmatter YAML
  (`name`, `description`).
- Registra la skill nueva en `.claude-plugin/plugin.json`, en el array
  `skills`.
- Mantén las skills concisas, imperativas y testeables. Pruébalas con una
  sesión de agente limpia antes de abrir un PR.

## Pull requests

- `master` está protegida: solo el mantenedor (Carlos Vera) commitea
  directo. Todos los demás trabajan en una rama nueva, abren un PR y el
  mantenedor verifica y mergea.
- Los PRs se mergean con rebase, el único método que admite el repo. Rama destino: `master`.
- Diffs mínimos — nada de refactors de paso mezclados con cambios que no
  vienen al caso.
- Cada PR mergeado te agrega a la grilla de contribuidores del README y
  suma para tus logros/badges de GitHub (p. ej. Pull Shark). Contribuir
  aquí también construye tu perfil, no solo el del mantenedor.

## Releases

Las actualizaciones salen solas como releases de GitHub: basta con subir
`version` en `.claude-plugin/plugin.json` (semver) dentro del PR. Cuando
ese commit llega a `master` y el CI pasa entero, `release.yml` crea el tag
`vX.Y.Z` y publica la release con las notas generadas, sin nadie de por
medio. Sin subir la versión no se publica nada; si el CI falla, tampoco.

Los usuarios se enteran solos: un hook de SessionStart chequea una vez al
día si hay tag nuevo, y `/braves-update` verifica y actualiza en cualquier
momento (o a mano: `git -C ~/.claude/skills/braves-skills pull`).

## Licencia

MIT. Las contribuciones se aceptan bajo la misma licencia — ver
[LICENSE](LICENSE).
