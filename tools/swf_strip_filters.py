#!/usr/bin/env python3
"""Retire les filtres (ombre, lueur, flou…) et modes de fusion des PlaceObject3 d'un SWF.

Usage : python3 tools/swf_strip_filters.py entree.swf sortie.swf
Sert à contourner les navigateurs où Ruffle n'affiche pas les objets filtrés.
"""
import struct, sys, zlib, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from swfmerge import matrix_end, cxform_end

FILTER_SIZE = {0: 23, 1: 9, 2: 15, 3: 27, 6: 80}  # DropShadow, Blur, Glow, Bevel, ColorMatrix

def filters_end(b, p):
    n = b[p]; p += 1
    for _ in range(n):
        t = b[p]; p += 1
        if t in FILTER_SIZE: p += FILTER_SIZE[t]
        elif t in (4, 7):  # GradientGlow, GradientBevel
            c = b[p]; p += 1 + c * 5 + 19
        elif t == 5:  # Convolution
            mx, my = b[p], b[p + 1]; p += 2 + 8 + mx * my * 4 + 4 + 1
        else: raise ValueError('filtre inconnu %d' % t)
    return p

def strip_po3(b):
    f1, f2 = b[0], b[1]
    p = 4  # flags + depth
    if f2 & 0x08 or (f2 & 0x10 and f1 & 0x02):  # HasClassName
        p = b.index(b'\0', p) + 1
    if f1 & 0x02: p += 2
    if f1 & 0x04: p = matrix_end(b, p)
    if f1 & 0x08: p = cxform_end(b, p, True)
    if f1 & 0x10: p += 2
    if f1 & 0x20: p = b.index(b'\0', p) + 1
    if f1 & 0x40: p += 2
    keep = b[4:p]
    q = p
    if f2 & 0x01: q = filters_end(b, q)
    if f2 & 0x02: q += 1
    if f2 & 0x04: q += 1
    rest = b[q:]
    return bytes([f1, f2 & ~0x07]) + b[2:4] + keep + rest

def tags(d, p, end):
    out = b''
    while p < end:
        h = struct.unpack('<H', d[p:p + 2])[0]; t = h >> 6; l = h & 63; s = 2
        if l == 63: l = struct.unpack('<I', d[p + 2:p + 6])[0]; s = 6
        b = d[p + s:p + s + l]
        if t == 70 and b[1] & 0x07: b = strip_po3(b)
        elif t == 39: b = b[:4] + tags(b, 4, len(b))
        out += struct.pack('<HI', (t << 6) | 63, len(b)) + b
        p += s + l
        if t == 0: break
    return out

def main(src, dst):
    d = open(src, 'rb').read(); sig = d[:3]
    body = zlib.decompress(d[8:]) if sig == b'CWS' else d[8:]
    nb = body[0] >> 3; p = (5 + 4 * nb + 7) // 8 + 4
    full = body[:p] + tags(body, p, len(body))
    open(dst, 'wb').write(b'FWS' + d[3:4] + struct.pack('<I', len(full) + 8) + full)
    print(dst, 'filtres retirés')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
