"""Encode a PNG render (RGBA) to WebP q82 with alpha. Usage: python3 tools/encode.py in.png out.webp [width]"""
import sys, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
if len(sys.argv) > 3:
    w = int(sys.argv[3]); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
im.save(dst, 'WEBP', quality=82, method=6, alpha_quality=80)
print(os.path.basename(dst), im.size, os.path.getsize(dst) // 1024, 'KB')
