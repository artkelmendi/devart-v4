"""Puts the shots of tools/self.mjs in place:  python tools/self.py <outDir>"""
import sys
from PIL import Image
D = sys.argv[1]
for n in ("home", "home-sq", "plans", "plans-sq"):
    Image.open(f"{D}/{n}.png").convert("RGB").save(f"public/og/{n}.png", optimize=True)
for n in ("devart", "devart-sq"):
    a = Image.open(f"{D}/{n}.png").convert("RGB"); print(n, a.size, "the dive's pixel is", "#%02x%02x%02x" % a.getpixel((1897, 1098)))
    a.save(f"public/work/{n}.webp", quality=82, method=6); a.crop((1717, 978, 2077, 1218)).save(f"public/work/{n}-px.png", optimize=True)  # TARGET and CROP in Dive.tsx
