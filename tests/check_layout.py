"""
Visual check of the project web page (docs/index.html): 360, 390, 768, 1024 and 1440 px, light and dark,
with the usual font and with a wide fallback font. Fails (exit 1) on text cut off, a page wider than the
screen, an image that does not load, a link to a missing file, or a script error.

    python tests/check_layout.py

Needs Playwright and Chrome; skips if they are missing.
"""
import asyncio
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
WIDTHS = [360, 390, 768, 1024, 1440]
FONTS = [None, '"DejaVu Sans", "Liberation Sans", Arial, sans-serif']
PROBE = """() => {
  const out = [], vis = e => e.offsetParent !== null;
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('page wider than the screen');
  document.querySelectorAll('body *').forEach(e => {
    if (!vis(e)) return;
    const cs = getComputedStyle(e);
    if (cs.overflow !== 'visible' && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll' && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0)
      out.push('cut off: "' + e.textContent.trim().slice(0, 40) + '"');
  });
  document.querySelectorAll('img').forEach(i => { if (i.complete && i.naturalWidth === 0) out.push('image not loading: ' + i.getAttribute('src')); });
    // text cut short with an ellipsis ("…") is a visible flaw too
  document.querySelectorAll('body *').forEach(e => {
    if (e.offsetParent === null || !e.textContent.trim()) return;
    const cs = getComputedStyle(e);
    if (cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.push('text cut off with "…": "' + e.textContent.trim().slice(0, 40) + '"');
  });
  return [...new Set(out)];
}"""


async def main():
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        print("layout check skipped: Playwright not installed")
        return
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    problems = []
    # every local link and image on the page must point at a file that exists
    import re
    html = (DOCS / "index.html").read_text(encoding="utf-8")
    for ref in re.findall(r'(?:href|src)="([^"#:]+)"', html):
        if not (DOCS / ref.split("?")[0]).exists():
            problems.append(f"link to a missing file: {ref}")
    tmp = Path(tempfile.mkdtemp())
    shutil.copytree(DOCS, tmp / "docs")
    async with async_playwright() as p:
        b = await p.chromium.launch(**({"executable_path": chrome} if chrome else {}), args=["--no-sandbox"])
        for font in FONTS:
            f = tmp / "docs" / ("wide.html" if font else "index.html")
            if font:
                f.write_text(html.replace("</head>", f"<style>body, body * {{ font-family: {font} !important; }}</style></head>", 1), encoding="utf-8")
            for scheme in ("light", "dark"):
                for w in WIDTHS:
                    pg = await b.new_page(viewport={"width": w, "height": 900}, color_scheme=scheme)
                    errs = []
                    pg.on("pageerror", lambda e: errs.append(str(e)))
                    await pg.route("**/*", lambda r: r.abort() if "gc.zgo" in r.request.url or "goatcounter" in r.request.url else r.continue_())
                    await pg.goto(f.as_uri())
                    await pg.wait_for_timeout(700)
                    tag = f"{scheme} {w}px" + (" wide-font" if font else "")
                    problems += [f"{tag}: {x}" for x in await pg.evaluate(PROBE)]
                    problems += [f"{tag}: script error {e}" for e in errs]
                    await pg.close()
        await b.close()
    for x in problems:
        print(x)
    if problems:
        sys.exit(f"layout check FAILED: {len(problems)} problem(s)")
    print(f"layout check passed: {len(WIDTHS)} widths x light/dark x 2 fonts, all images and file links load")


if __name__ == "__main__":
    asyncio.run(main())
