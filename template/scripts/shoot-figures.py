"""
Screenshot every figure of every module so you can eyeball overlaps and clipping.

  npm run build && npx serve out -l 4010 &   # in another terminal
  npm run shots                               # → shots/<module>-<n>.png
  python3 scripts/shoot-figures.py --base http://localhost:4010 --module how-to-study

Needs: pip install playwright && python3 -m playwright install chromium
(or pass --chrome /usr/bin/google-chrome to use an installed Chrome).
"""
import argparse, json, pathlib, re, subprocess
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:4010")
ap.add_argument("--module", help="only this module id")
ap.add_argument("--out", default="shots")
ap.add_argument("--chrome", help="path to a Chrome binary")
a = ap.parse_args()

# Module ids come from folder names: NN-slug → slug
mods = sorted(p.name for p in pathlib.Path("src/content/modules").iterdir() if re.match(r"^\d{2}-", p.name))
ids = [re.sub(r"^\d{2}-", "", m) for m in mods]
if a.module:
    ids = [i for i in ids if i == a.module]
out = pathlib.Path(a.out); out.mkdir(exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(**({"executable_path": a.chrome} if a.chrome else {}))
    pg = b.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
    errors = []
    pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
    total = 0
    for mid in ids:
        pg.goto(f"{a.base}/modules/{mid}/", wait_until="networkidle")
        pg.wait_for_timeout(600)
        figs = pg.locator("figure")
        n = figs.count()
        for i in range(n):
            figs.nth(i).screenshot(path=str(out / f"{mid}-{i + 1}.png"))
        total += n
        print(f"{mid}: {n} figure(s)")
    b.close()
print(f"\n{total} screenshots in {out}/ — console errors: {len(errors)}")
for e in errors[:10]:
    print("  ", e)
