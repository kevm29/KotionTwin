#!/usr/bin/env python3
"""swfmerge9 : ajoute les définitions d'une bibliothèque Flash 9+ (AS3 : images, sprites, DoABC, SymbolClass)
dans un SWF compilé par Haxe, comme le faisait -swf-lib (que Haxe 2.07 refuse pour gfx.swf de Kube).

Usage : swfmerge9.py code.swf sortie.swf lib.swf
Les identifiants de la bibliothèque sont gardés : le SWF Haxe ne définit que le symbole 0 (classe principale)."""
import struct, sys, zlib

def read(p):
    d = open(p, 'rb').read()
    if d[:3] == b'CWS': d = d[:8] + zlib.decompress(d[8:])
    nb = d[8] >> 3
    hdr_end = 8 + (5 + nb * 4 + 7) // 8 + 4
    off = hdr_end; tags = []
    while off < len(d):
        st = off
        h = struct.unpack('<H', d[off:off + 2])[0]; off += 2
        t, l = h >> 6, h & 63
        if l == 63: l = struct.unpack('<I', d[off:off + 4])[0]; off += 4
        off += l
        tags.append((t, d[st:off]))
        if t == 0: break
    return d, hdr_end, tags

code, hend, ctags = read(sys.argv[1])
_, _, ltags = read(sys.argv[3])
SKIP = {0, 1, 9, 69, 77, 86, 65}
out = []
for t, b in ctags:
    if t in (72, 82):
        out += [lb for lt, lb in ltags if lt not in SKIP]
    out.append(b)
body = code[8:hend] + b''.join(out)
data = b'FWS' + bytes([code[3]]) + struct.pack('<I', 8 + len(body)) + body
open(sys.argv[2], 'wb').write(data)
