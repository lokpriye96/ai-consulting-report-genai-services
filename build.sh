#!/usr/bin/env bash
# Rebuilds the inputs, data/derived.json, the README figures, the deck, its PDF and the
# slide images on the web page, then proves every public file agrees with the data.
# Run Project 2's run_all.sh first when Project 1 or Project 2 changed.
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1   # never run tests from a stale cached copy
cd "$(dirname "$0")"
if [ -d ../genai-services-market-analytics ]; then python src/sync_inputs.py; fi
python src/derive.py > /dev/null
python src/sync_text.py
node src/build_deck.js
soffice --headless --convert-to pdf --outdir outputs outputs/TCS_AI_Deflation_Strategy.pptx
python src/protect_pdf.py outputs/TCS_AI_Deflation_Strategy.pdf
cp outputs/TCS_AI_Deflation_Strategy.pdf docs/TCS_AI_Deflation_Strategy.pdf
python src/render_slides.py
python -m pytest -q
python tests/check_layout.py
