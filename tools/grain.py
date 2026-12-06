"""Paper grain tile for the page: 128x128, luminance + alpha only, seed 7.
Sparse dark and light specks at low alpha. Over --paper (#F1F1EE) it gives sigma ~2 levels
with mean within 1 level of --paper. Usage: python3 tools/grain.py (writes assets/img/grain.png)"""
import random, os
from PIL import Image
random.seed(7)
N = 128
im = Image.new('LA', (N, N), (0, 0))
px = im.load()
for y in range(N):
    for x in range(N):
        r = random.random()
        if r < 0.22:
            px[x, y] = (0, random.choice((2, 4, 6)))       # dark speck
        elif r < 0.52:
            px[x, y] = (255, random.choice((30, 46, 62)))  # light speck
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img', 'grain.png')
im.save(os.path.normpath(out), optimize=True)
# report the effect over the paper colour
import statistics
P = 0xF1
vals = []
for y in range(N):
    for x in range(N):
        l, a = px[x, y]; a /= 255
        vals.append(P * (1 - a) + l * a)
print(os.path.normpath(out), os.path.getsize(out), 'bytes; mean %.2f (paper %d), sigma %.2f' % (statistics.mean(vals), P, statistics.pstdev(vals)))
