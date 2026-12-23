"""
Consistency tests: every public file of this report must agree with the data. Run:
    python -m pytest -q tests/test_consistency.py

Covers the README, the deck (.pptx), both copies of the PDF, the slide images on the
web page, the slide-6 labels and (when Project 2 sits next to this repo) the inputs.
A failure names the file and the stale value.
"""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
import sync_inputs  # noqa: E402
import sync_text  # noqa: E402

D = json.loads((ROOT / "data" / "derived.json").read_text())
STATS = json.loads((ROOT / "data" / "inputs" / "stats.json").read_text())
PPTX = ROOT / "outputs" / "TCS_AI_Deflation_Strategy.pptx"
PDF_OUT = ROOT / "outputs" / "TCS_AI_Deflation_Strategy.pdf"
PDF_WEB = ROOT / "docs" / "TCS_AI_Deflation_Strategy.pdf"
SLIDES = ROOT / "docs" / "slides"
FIRMS = ["Accenture", "TCS", "Capgemini", "Cognizant", "Infosys", "HCLTech", "Wipro", "Tech Mahindra"]
MARK = re.compile(r"<!--f:[a-z0-9_]+-->|<!--/f-->")

RHOS = {f"{STATS[k]:.2f}".replace("-", "−") for k in STATS if k.startswith("spearman")}
PS = {f"{STATS[k]:.2f}" for k in STATS if k.startswith("p_value")}
EVENTS = D["p1"]["events_verified"]


def _norm(t):
    return MARK.sub("", t).replace("-0.", "−0.")


def _scan(name, text):
    t, bad = _norm(text), []
    for m in re.finditer(r"(?:ρ\s*=?\s*|correlat\w*\s+|\(\s*)(−0\.\d\d)\b", t):
        if m.group(1) not in RHOS:
            bad.append(f"{name}: correlation {m.group(1)} (data has {sorted(RHOS)})")
    for m in re.finditer(r"(?:\bp\s*[≈=]\s*|≈\s*)(0\.\d\d)\b", t):
        if m.group(1) not in PS:
            bad.append(f"{name}: p-value {m.group(1)} (data has {sorted(PS)})")
    for m in re.finditer(r"\b(\d{2,3})(?:-event|\s+events)\b", t):
        if int(m.group(1)) != EVENTS:
            bad.append(f"{name}: event count {m.group(1)} (data has {EVENTS})")
    return bad


def _pdf_text(p):
    if not shutil.which("pdftotext"):
        pytest.skip("pdftotext not installed")
    return subprocess.run(["pdftotext", "-layout", str(p), "-"], capture_output=True, text=True, check=True).stdout


def _pptx_text(p):
    from pptx import Presentation
    out = []
    for slide in Presentation(str(p)).slides:
        for sh in slide.shapes:
            if sh.has_text_frame:
                out.append(sh.text_frame.text)
            if getattr(sh, "has_chart", False) and sh.has_chart and sh.chart.has_title:
                out.append(sh.chart.chart_title.text_frame.text)
    return "\n".join(out)


def _sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


# ---------------------------------------------------------------- prevent: README is generated
def test_readme_figures_match_data():
    _, changes = sync_text.sync((ROOT / "README.md").read_text(), D["readme"])
    assert not changes, "README out of date (run src/sync_text.py): " + "; ".join(changes)


# ---------------------------------------------------------------- detect: public text
def test_readme_has_no_stale_figures():
    assert not _scan("README.md", (ROOT / "README.md").read_text())


def test_deck_has_no_stale_figures():
    assert not _scan(PPTX.name, _pptx_text(PPTX))


def test_both_pdfs_identical_and_current():
    assert _sha(PDF_OUT) == _sha(PDF_WEB), "docs/ PDF differs from outputs/ PDF: copy the new PDF into docs/"
    pdf_t, pptx_t = _pdf_text(PDF_WEB), _pptx_text(PPTX)
    assert not _scan("TCS_AI_Deflation_Strategy.pdf", pdf_t)
    num = re.compile(r"\d+(?:[.,]\d+)*%?")
    missing = set(num.findall(_norm(pptx_t))) - set(num.findall(_norm(pdf_t).replace("\n", " ")))
    assert not missing, f"PDF is older than the deck: missing {sorted(missing)[:10]} (re-export the PDF)"


def test_slide_images_made_from_current_pdf():
    man = json.loads((SLIDES / "manifest.json").read_text())
    assert man["pdf_sha256"] == _sha(PDF_WEB), "slide images are older than the PDF: re-render docs/slides (build.sh)"
    pngs = sorted(SLIDES.glob("slide-*.png"))
    assert len(pngs) == man["pages"], f"{len(pngs)} slide images but the PDF has {man['pages']} pages"
    for p in pngs:
        assert man["images"].get(p.name) == _sha(p), f"{p.name} changed after the manifest was written"


def test_scatter_labels_each_firm_once():
    """The announcements-vs-growth chart: every firm labelled exactly once (chart label or side label)."""
    with zipfile.ZipFile(PPTX) as z:
        slides = sorted(n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n))
        for s in slides:
            xml = z.read(s).decode("utf8")
            rels = z.read(s.replace("slides/", "slides/_rels/") + ".rels").decode("utf8")
            charts = re.findall(r'Target="(?:\.\./|/ppt/)charts/(chart\d+\.xml)"', rels)
            for c in charts:
                cx = z.read("ppt/charts/" + c).decode("utf8")
                if "announcements vs growth" not in cx:
                    continue
                labels = re.findall(r"<c:dLbl>.*?</c:dLbl>", cx, re.S)
                chart_names = [t for lb in labels for t in re.findall(r"<a:t>([^<]*)</a:t>", lb)]
                side = re.findall(r'name="label-([^"]+)"', xml)
                counts = {f: chart_names.count(f) + side.count(f) for f in FIRMS}
                assert all(v == 1 for v in counts.values()), f"{s}: firm labels {counts}"
                return
    pytest.fail("announcements-vs-growth chart not found in the deck")


# ---------------------------------------------------------------- cross-project
def test_snapshot_matches_events():
    snap = json.loads((ROOT / "data" / "inputs" / "p1_snapshot.json").read_text())
    assert snap["events_verified"] == EVENTS


@pytest.mark.skipif(not sync_inputs.P2.exists(), reason="Project 2 repo not checked out next to this one")
def test_inputs_identical_to_project2():
    stale = [n for n, rel in sync_inputs.FROM_P2.items()
             if (sync_inputs.P2 / rel).read_bytes() != (ROOT / "data" / "inputs" / n).read_bytes()]
    assert not stale, f"inputs differ from Project 2: {stale} (run src/sync_inputs.py, then build.sh)"


if __name__ == "__main__":
    sys.exit(pytest.main([__file__, "-q"]))


def test_web_page_headline_figures_match_data():
    """docs/index.html has hand-typed headline figures: they must equal data/derived.json."""
    import json, re, html as h
    d = json.loads((Path(__file__).resolve().parents[1] / "data" / "derived.json").read_text())
    t = (Path(__file__).resolve().parents[1] / "docs" / "index.html").read_text(encoding="utf-8")
    t = re.sub(r"\s+", " ", h.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S))))
    tcs = d["tcs"]
    core = f"{tcs['non_ai_growth_pct']:+.1f}%".replace("-", "−").replace("+", "+")
    for need in (f"${tcs['ai_runrate_bn']:.1f} bn", f"({tcs['ai_share_pct']}%)", core, f"~{d['ai_needed_flat_pct']}%"):
        assert need in t, f"docs/index.html is missing {need!r}: update the hand-typed headline figures"
