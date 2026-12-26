#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
if [ ! -x .venv/bin/python ]; then
  python3 -m venv .venv
fi
if [ ! -x .venv/bin/hugo ]; then
  .venv/bin/python -m pip install -r requirements.txt
fi
export PATH="$PWD/.venv/bin:$PATH"
if [ "$#" -eq 0 ]; then set -- demo; fi
exec python blog.py "$@"
