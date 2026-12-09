#!/usr/bin/env python3
"""Remplace xml/_crypt.xml (absent de l'archive, XML chiffrés pour mt.flash.FastCrypt) :
écrit un Hash Haxe sérialisé en clair { "xml/virus.xml" : contenu, ... }.
Usage : mkres.py <copie de Muxxu/Intrusion>"""
import sys, urllib.parse
R = sys.argv[1]
def s(x):
    e = urllib.parse.quote(x, safe="-_.!~*'()")
    return "y%d:%s" % (len(e), e)
parts = ["b"]
for k in ("virus", "antivirus", "valuables", "chipsets"):
    parts += [s("xml/%s.xml" % k), s(open("%s/xml/%s.xml" % (R, k), encoding="utf-8").read())]
parts.append("h")
open("%s/xml/_crypt.xml" % R, "w").write("".join(parts))
