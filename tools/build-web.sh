#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/site
cp examples/midi/tic-et-tac.mid build/site/
cp web/{index.html,style.css,app.js,processor.js} build/site/
python3 tools/python/embed_jette.py build/generated/Jette.hpp
em++ -Ibuild/generated -std=c++17 -O2 -fno-exceptions -Isrc/engine src/engine/Engine.cpp web/bridge.cpp \
    --no-entry -s STANDALONE_WASM=1 \
    -s 'EXPORTED_FUNCTIONS=["_setup","_modal","_expression","_strike","_render","_left_buffer","_right_buffer"]' \
    -o build/site/engine.wasm

# Pages caches assets for ten minutes. Bind every request to the same revision.
revision=$(git rev-parse HEAD)
sed -i "s|./app.js|./app.js?v=$revision|; s|./style.css|./style.css?v=$revision|; s|./tic-et-tac.mid|./tic-et-tac.mid?v=$revision|" build/site/index.html
sed -i "s|./processor.js|./processor.js?v=$revision|; s|./engine.wasm|./engine.wasm?v=$revision|" build/site/app.js

# This entry point also works for visitors with the previous homepage cached.
mkdir -p build/site/jouer
sed 's|<head>|<head><base href="../">|' build/site/index.html > build/site/jouer/index.html
