#!/bin/sh
set -eu
git init -q
printf 'export const Header = () => <button>Comprar</button>;\n' > Header.tsx
