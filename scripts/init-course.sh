#!/usr/bin/env bash
# Create a new course app from the sabaq template.
#
#   scripts/init-course.sh <dest-dir> [--example <name>] [--keep-demo]
#
#   <dest-dir>         where the app goes (must not exist)
#   --example <name>   start from examples/<name> (its modules + course.config.ts)
#   --keep-demo        keep the 00-how-to-study demo module (dropped by default when an example is used)
#
# Afterwards: cd <dest-dir> && npm install && npm run check && npm run dev
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?usage: init-course.sh <dest-dir> [--example <name>] [--keep-demo]}"; shift
example=""; keep_demo=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --example) example="$2"; shift 2 ;;
    --keep-demo) keep_demo=1; shift ;;
    *) echo "unknown option $1" >&2; exit 1 ;;
  esac
done
[[ -e "$dest" ]] && { echo "$dest already exists" >&2; exit 1; }
mkdir -p "$dest"
tar -C "$here/template" --exclude=node_modules --exclude=.next --exclude=out --exclude=src/content/modules.generated.ts -cf - . | tar -C "$dest" -xf -
if [[ -n "$example" ]]; then
  ex="$here/examples/$example"
  [[ -d "$ex" ]] || { echo "no example $example" >&2; exit 1; }
  [[ -z "$keep_demo" ]] && rm -rf "$dest/src/content/modules/00-how-to-study"
  cp -r "$ex/modules/." "$dest/src/content/modules/"
  [[ -f "$ex/course.config.ts" ]] && cp "$ex/course.config.ts" "$dest/src/course.config.ts"
fi
echo "Created $dest"
echo "Next: cd $dest && npm install && npm run check && npm run dev"
