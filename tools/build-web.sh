#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/site
cp web/{index.html,style.css,app.js,processor.js} build/site/
python3 tools/python/embed_jette.py build/generated/Jette.hpp
em++ -Ibuild/generated -std=c++17 -O2 -fno-exceptions -Isrc/engine src/engine/Engine.cpp web/bridge.cpp \
    --no-entry -s STANDALONE_WASM=1 \
    -s 'EXPORTED_FUNCTIONS=["_setup","_strike","_render","_left_buffer","_right_buffer"]' \
    -o build/site/engine.wasm
