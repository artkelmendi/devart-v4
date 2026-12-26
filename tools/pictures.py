"""Turns the shots of tools/capture.mjs into every picture the work list loads:  python tools/pictures.py <shotsDir> <slug> …"""
import sys
from PIL import Image
D, slugs = sys.argv[1], sys.argv[2:]
fit = lambda im, w: im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
for s in slugs:
    for k, m, strip, wide, thumb, device, dw in (("d", "", "scroll", 800, 960, "laptop", 1200), ("p", "-m", "mstrip", 600, 360, "phone", 400)):
        a, b = (Image.open(f"{D}/{s}-{k}{i}.png").convert("RGB") for i in (0, 1))
        a.save(f"public/work/{s}{m}.jpg", quality=84, optimize=True, progressive=True)
        fit(a, thumb).save(f"public/work/thumb/{s}{m}.jpg", quality=80, optimize=True, progressive=True)
        fit(a, dw).save(f"public/work/{device}/{s}.webp", quality=82, method=6)
        page = Image.new("RGB", (a.width, a.height + b.height)); page.paste(a, (0, 0)); page.paste(b, (0, a.height)); page = fit(page, wide)
        page.save(f"public/work/{strip}/{s}.webp", quality=78, method=6); print(s, strip, page.size, f"{page.height / fit(a, wide).height:.3f} screens")
