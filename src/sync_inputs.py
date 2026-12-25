"""
Copy this report's inputs from Project 2, byte for byte.

    python src/sync_inputs.py [path/to/genai-services-market-analytics]

Project 2 must be rebuilt first (its run_all.sh). The two files curated for this report
(tcs_ai_disclosures.csv, p2_sources_used.csv) are not touched.
"""
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
P2 = ROOT.parent / "genai-services-market-analytics"
IN = ROOT / "data" / "inputs"

# input file -> where it lives in Project 2
FROM_P2 = {
    "01_market_share.csv": "outputs/sql_results/01_market_share.csv",
    "02_ai_pool.csv": "outputs/sql_results/02_ai_pool.csv",
    "03_non_ai_vs_ai.csv": "outputs/sql_results/03_non_ai_vs_ai.csv",
    "04_productivity.csv": "outputs/sql_results/04_productivity.csv",
    "05_momentum_vs_revenue.csv": "outputs/sql_results/05_momentum_vs_revenue.csv",
    "06_scorecard.csv": "outputs/sql_results/06_scorecard.csv",
    "market_sizing.csv": "outputs/analysis/market_sizing.csv",
    "scenarios.csv": "outputs/analysis/scenarios.csv",
    "stats.json": "outputs/analysis/stats.json",
    "p1_ci_events.csv": "data/raw/p1_ci_events.csv",
    "p1_snapshot.json": "data/raw/p1_snapshot.json",
}


def main():
    global P2
    if len(sys.argv) > 1:
        P2 = Path(sys.argv[1])
    if not P2.exists():
        sys.exit(f"Project 2 not found at {P2}")
    changed = []
    for name, rel in FROM_P2.items():
        src, dst = P2 / rel, IN / name
        if not dst.exists() or src.read_bytes() != dst.read_bytes():
            changed.append(name)
        shutil.copyfile(src, dst)
    print("inputs synced from Project 2" + (f"; changed: {', '.join(changed)}" if changed else "; nothing changed"))


if __name__ == "__main__":
    main()
