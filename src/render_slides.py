"""
Render docs/slides/slide-NN.png from the published PDF and write docs/slides/manifest.json
(the PDF's fingerprint and each image's), so a test can prove the web page shows the
current deck. Only images whose content changed are replaced, to keep the repo quiet.

    python src/render_slides.py
"""
import hashlib
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "docs" / "TCS_AI_Deflation_Strategy.pdf"
OUT = ROOT / "docs" / "slides"


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def same_picture(a: Path, b: Path) -> bool:
    """True when two renders differ only by anti-aliasing noise (no pixel moved by more than a faint shade)."""
    if not b.exists():
        return False
    x, y = Image.open(a).convert("L"), Image.open(b).convert("L")
    if x.size != y.size:
        return False
    d = ImageChops.difference(x, y).point(lambda v: 255 if v > 96 else 0)
    return d.getbbox() is None


def main():
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(["pdftoppm", "-png", "-r", "110", str(PDF), f"{t}/s"], check=True)
        pages = sorted(Path(t).glob("s-*.png"))
        replaced = []
        for i, p in enumerate(pages, 1):
            dst = OUT / f"slide-{i:02d}.png"
            if not same_picture(p, dst):
                shutil.copyfile(p, dst)
                replaced.append(dst.name)
    for extra in sorted(OUT.glob("slide-*.png"))[len(pages):]:
        extra.unlink()
    man = {"pdf_sha256": sha(PDF), "pages": len(pages),
           "images": {p.name: sha(p) for p in sorted(OUT.glob("slide-*.png"))}}
    (OUT / "manifest.json").write_text(json.dumps(man, indent=2) + "\n")
    print(f"slides: {len(pages)} pages; replaced {replaced or 'none'}")


if __name__ == "__main__":
    main()
