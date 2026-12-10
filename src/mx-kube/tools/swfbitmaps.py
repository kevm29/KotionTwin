#!/usr/bin/env python3
"""Extrait les images sans perte (DefineBitsLossless/2) d'un SWF, nommées d'après la SymbolClass.
Usage : swfbitmaps.py lib.swf dossier"""
import sys, os, zlib, struct
from PIL import Image
d = open(sys.argv[1], 'rb').read()
if d[:3] == b'CWS': d = d[:8] + zlib.decompress(d[8:])
nb = d[8] >> 3; off = 8 + (5 + nb * 4 + 7) // 8 + 4
tags = []
while off < len(d):
    h = struct.unpack('<H', d[off:off + 2])[0]; off += 2
    t, l = h >> 6, h & 63
    if l == 63: l = struct.unpack('<I', d[off:off + 4])[0]; off += 4
    tags.append((t, d[off:off + l])); off += l
    if t == 0: break
names = {}
for t, b in tags:
    if t == 76:
        n = struct.unpack('<H', b[:2])[0]; p = 2
        for _ in range(n):
            cid = struct.unpack('<H', b[p:p + 2])[0]; p += 2
            e = b.index(b'\0', p); names[cid] = b[p:e].decode(); p = e + 1
os.makedirs(sys.argv[2], exist_ok=True)
for t, b in tags:
    if t not in (20, 36): continue
    cid, fmt, w, h = struct.unpack('<HBHH', b[:7])
    if fmt == 3:
        n = b[7] + 1; raw = zlib.decompress(b[8:])
        cs = 4 if t == 36 else 3; pal = raw[:n * cs]; pw = (w + 3) & ~3; px = raw[n * cs:]
        im = Image.new('RGBA', (w, h))
        for y in range(h):
            for x in range(w):
                i = px[y * pw + x]; c = pal[i * cs:i * cs + cs]
                im.putpixel((x, y), (c[0], c[1], c[2], c[3] if cs == 4 else 255))
    else:
        raw = zlib.decompress(b[7:])
        im = Image.new('RGBA', (w, h)); pix = []
        for i in range(0, w * h * 4, 4):
            a, r, g, bb = raw[i:i + 4]
            if t == 36 and a and a < 255: r, g, bb = (min(255, r * 255 // a), min(255, g * 255 // a), min(255, bb * 255 // a))
            pix.append((r, g, bb, a if t == 36 else 255))
        im.putdata(pix)
    im.save(os.path.join(sys.argv[2], names.get(cid, 'id%d' % cid) + '.png'))
