#!/bin/sh
set -eu
mkdir -p components
printf '{"name":"shop","dependencies":{"react":"19.0.0"}}\n' > package.json
