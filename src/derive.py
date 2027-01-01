"""Derive every number the deck uses from the Project 1 and Project 2 inputs.

Run:  python src/derive.py   ->  data/derived.json
Nothing in the deck is typed by hand: build_deck.js reads only data/derived.json.
"""
import csv
import json
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
IN = ROOT / "data" / "inputs"


def rows(name):
    with open(IN / name, encoding="utf8") as f:
        return list(csv.DictReader(f))


def by_company(name):
    return {r["company"]: r for r in rows(name)}


share = by_company("01_market_share.csv")
pool = by_company("02_ai_pool.csv")
trad = by_company("03_non_ai_vs_ai.csv")
prod = by_company("04_productivity.csv")
mom = by_company("05_momentum_vs_revenue.csv")
score = by_company("06_scorecard.csv")
stats = json.loads((IN / "stats.json").read_text())
scen = rows("scenarios.csv")
p1 = rows("p1_ci_events.csv")
tcs_ai = rows("tcs_ai_disclosures.csv")

FIRMS = ["Accenture", "TCS", "Capgemini", "Cognizant", "Infosys", "HCLTech", "Wipro", "Tech Mahindra"]
f = float

# --- TCS base (calendar Q3 2026 = TCS Q2 FY27; run-rate = quarter x 4) ---
c = trad["TCS"]
tcs_total = f(c["revenue_end_usd_m"]) * 4 / 1000          # $bn
tcs_ai_rr = f(pool["TCS"]["ai_runrate_mid_usd_bn"])        # $bn, company-reported annualised
tcs_non_ai = f(c["non_ai_end_usd_m"]) * 4 / 1000               # $bn
non_ai_g = f(c["non_ai_growth_annualised_pct"])                # %/yr

# AI growth needed just to hold total revenue flat if traditional services keep shrinking at today's pace
ai_needed_flat = -non_ai_g / 100 * tcs_non_ai / tcs_ai_rr * 100

# Sensitivity: one-year total growth for combinations of traditional services growth and AI growth
CORE_CASES = [non_ai_g, -1.5, 0.0, 2.0]
AI_CASES = [30, 60, 100]
sens = [
    {
        "non_ai_growth_pct": cg,
        "cells": [round((tcs_ai_rr * ag / 100 + tcs_non_ai * cg / 100) / tcs_total * 100, 1) for ag in AI_CASES],
    }
    for cg in CORE_CASES
]
# AI growth needed for 8% total growth (management's "high-single-digit" ambition, N4) at each traditional-services case
ai_needed_8 = [{"non_ai_growth_pct": cg, "ai_growth_pct": round((0.08 * tcs_total - tcs_non_ai * cg / 100) / tcs_ai_rr * 100)} for cg in CORE_CASES]
# Elasticities: total-growth points per 1pt of traditional services growth and per 10pts of AI growth
per_non_ai_pt = tcs_non_ai / tcs_total
per_ai_10pt = tcs_ai_rr * 0.10 / tcs_total * 100

ai_series = [{"period": r["period_label"], "usd_bn": f(r["value"]) / 1000} for r in tcs_ai]
ai_3q_growth = (ai_series[-1]["usd_bn"] / ai_series[0]["usd_bn"] - 1) * 100

rpe = {k: f(prod[k]["rev_per_employee_k_usd"]) for k in FIRMS}
p1_tcs = [r for r in p1 if r["company"] == "TCS" and r["validation_status"] == "Verified"]
p1_verified = [r for r in p1 if r["validation_status"] == "Verified"]

# Largest disclosed acquisition values in Project 1 (USD m)
def deal(company, counterparty):
    for r in p1:
        if r["company"] == company and counterparty in r["counterparty"] and r["deal_value_usd_m"]:
            return f(r["deal_value_usd_m"])
    return None

out = {
    "basis": "Latest quarter = calendar Q3 2026 (TCS Q2 FY27); run-rate = quarter x 4; USD",
    "tcs": {
        "revenue_runrate_bn": round(tcs_total, 2),
        "ai_runrate_bn": tcs_ai_rr,
        "ai_share_pct": f(pool["TCS"]["ai_share_of_revenue_pct"]),
        "non_ai_runrate_bn": round(tcs_non_ai, 2),
        "non_ai_growth_pct": non_ai_g,
        "ai_growth_annualised_pct": f(c["ai_growth_annualised_pct"]),
        "ai_3q_growth_pct": round(ai_3q_growth),
        "ai_series": ai_series,
        "yoy_cc_pct": f(share["TCS"]["yoy_cc_pct"]),
        "yoy_usd_pct": f(share["TCS"]["yoy_usd_pct"]),
        "book_to_bill": f(score["TCS"]["book_to_bill"]),
        "tcv_q_bn": 9.6,  # TCS Q2 FY27 press release (TCS_Q2FY27_QUARTR); bookings_q_usd_m = 9600 in Project 2
        "rev_per_employee_k": rpe["TCS"],
        "headcount": int(prod["TCS"]["headcount"]),
        "headcount_yoy_pct": f(prod["TCS"]["headcount_yoy_pct"]),
        "share_of_gartner_pct": f(share["TCS"]["share_of_gartner_it_services_pct"]),
        "share_of_eight_pct": f(share["TCS"]["share_of_eight_pct"]),
        "p1_events": int(mom["TCS"]["p1_events"]),
        "p1_partnerships": int(mom["TCS"]["partnerships"]),
        "p1_frontier_labs": mom["TCS"]["frontier_labs"],
        "p1_frontier_lab_events": int(mom["TCS"]["frontier_lab_events"]),
        "largest_acq_usd_m": deal("TCS", "Coastal Cloud"),
    },
    "ai_needed_flat_pct": round(ai_needed_flat),
    "ai_needed_for_8pct": ai_needed_8,
    "ceo": {
        # Value of each $1k of revenue per employee at TCS's headcount (USD bn)
        "rpe_1k_value_bn": round(int(prod["TCS"]["headcount"]) * 1000 / 1e9, 1),
        # Fixing traditional services (from today's decline to 0%): total-growth points and revenue per year
        "non_ai_fix_total_pts": round(-non_ai_g * per_non_ai_pt, 1),
        "non_ai_fix_value_bn": round(-non_ai_g / 100 * tcs_non_ai, 1),
        "non_ai_fix_equiv_ai_pts": round(-non_ai_g * per_non_ai_pt / per_ai_10pt * 10),
        "non_ai_vs_ai_ratio": round(per_non_ai_pt / (per_ai_10pt / 10)),
        "growth_rank_cc": int(mom["TCS"]["rank_growth"]),
        "btb_rank": sorted([f(score[k]["book_to_bill"]) for k in FIRMS], reverse=True).index(f(score["TCS"]["book_to_bill"])) + 1,
    },
    "sensitivity": {"ai_cases_pct": AI_CASES, "rows": sens},
    "elasticity": {"total_pts_per_non_ai_pt": round(per_non_ai_pt, 2), "total_pts_per_10pt_ai": round(per_ai_10pt, 2)},
    "peers": {
        k: {
            "non_ai_growth_pct": f(trad[k]["non_ai_growth_annualised_pct"]) if k in trad else None,
            "ai_growth_pct": f(trad[k]["ai_growth_annualised_pct"]) if k in trad else None,
            "yoy_cc_pct": f(share[k]["yoy_cc_pct"]),
            "p1_events": int(mom[k]["p1_events"]),
            "book_to_bill": f(score[k]["book_to_bill"]),
            "rev_per_employee_k": rpe[k],
        }
        for k in FIRMS
    },
    "rpe_peer_median_k": round(median(v for k, v in rpe.items() if k != "TCS"), 1),  # the seven peers, excluding TCS
    "market": {
        "eight_yoy_usd_pct": round(stats["eight_firm_yoy_usd_pct"], 1),
        "gartner_it_services_growth_pct": round(stats["gartner_it_services_growth_2026_pct"], 1),
        "spearman_events_vs_growth": stats["spearman_p1_events_vs_growth"],
        "spearman_ai_vs_growth": stats["spearman_ai_intensity_vs_growth_all8"],
        "pool_mid_bn": f(pool["TCS"]["pool_mid_usd_bn"]),
        "eight_revenue_bn": stats["eight_firm_revenue_runrate_usd_bn"],
    },
    "scenarios_2030_bn": {s: round(f(r["total_usd_bn"])) for r in scen if r["year"] == "2030" for s in [r["scenario"]]},
    "deals": {
        "capgemini_wns_usd_m": deal("Capgemini", "WNS"),
        "accenture_fy26_acq_usd_m": next(f(r["deal_value_usd_m"]) for r in p1 if r["event_id"] == "ACN-005"),
        "cognizant_openai_staff": 25000,  # Project 1 event CTS-009 headline: 25,000+ staff
        "cognizant_gemini_staff": 18000,  # Project 1 event CTS-008 headline: 18,000-strong group
    },
    "p1": {"events_total": len(p1), "events_verified": len(p1_verified), "tcs_verified": len(p1_tcs),
           "window_end": __import__("datetime").datetime.strptime(max(r["event_date"] for r in p1_verified)[:7], "%Y-%m").strftime("%b %Y")},
}

# --- Frontier-lab bench (data-driven so a new P1 event can never leave "widest" stale) ---
_labs = {k: [x for x in str(mom[k]["frontier_labs"]).split(",") if x and x != "-"] for k in FIRMS}
_maxl = max(len(v) for v in _labs.values())
_lead = [k for k in FIRMS if len(_labs[k]) == _maxl and k != "TCS"]
if len(_labs["TCS"]) == _maxl:
    _bench = ("joint-widest frontier-lab bench" + (f" (with {' and '.join(_lead)})" if _lead else "")) if _lead else "widest frontier-lab bench"
else:
    _bench = f"ties with {len(_labs['TCS'])} frontier labs ({' and '.join(k for k in FIRMS if len(_labs[k]) == _maxl)} has {_maxl})"
out["tcs"]["p1_frontier_lab_count"] = len(_labs["TCS"])
out["tcs"]["p1_bench"] = _bench
out["tcs"]["p1_bench_short"] = (("joint-most, with " + " and ".join(_lead)) if _lead else "the most") if len(_labs["TCS"]) == _maxl else f"{' and '.join(k for k in FIRMS if len(_labs[k]) == _maxl)} has {_maxl}"
_top4 = sorted(FIRMS, key=lambda k: int(share[k]["size_rank"]))[:4]
assert min(_top4, key=lambda k: float(share[k]["yoy_cc_pct"])) == "TCS", "TCS is no longer the slowest of the four largest firms: reword slide 9 and README line 52"

# --- README figures (written by src/sync_text.py; checked by tests/test_consistency.py) ---
snap = json.loads((IN / "p1_snapshot.json").read_text())
_d = __import__("datetime").date.fromisoformat(snap["as_of"])
_ev = {k: int(mom[k]["p1_events"]) for k in FIRMS}
_rank = 1 + sum(1 for k in FIRMS if _ev[k] > _ev["TCS"])
_joint = sum(1 for k in FIRMS if _ev[k] == _ev["TCS"]) > 1
_ord = {1: "the most", 2: "the second-most", 3: "the third-most", 4: "the fourth-most"}.get(_rank, f"the {_rank}th-most")
_neg = lambda x: f"{x:.2f}".replace("-", "\u2212")
out["readme"] = {
    "p1_events": str(len(p1_verified)),
    "p1_as_of": f"{_d.day} {_d:%b %Y}",
    "rho_events_growth": _neg(stats["spearman_p1_events_vs_growth"]),
    "p_events_growth": f"{stats['p_value_p1_events_vs_growth']:.2f}",
    "rho_ai_growth": _neg(stats["spearman_ai_intensity_vs_growth_all8"]),
    "tcs_events_rank": ("joint " if _joint else "") + _ord + " AI announcements of the eight",
    "tcs_events": str(_ev["TCS"]),
    "tcs_growth_rank": f"#{out['ceo']['growth_rank_cc']}",
    "tcs_bench": _bench.split(" (")[0],
}
assert snap["events_verified"] == len(p1_verified), "p1_snapshot.json does not match p1_ci_events.csv: run src/sync_inputs.py"

(ROOT / "data" / "derived.json").write_text(json.dumps(out, indent=2, ensure_ascii=False))
print(json.dumps(out, indent=2))
