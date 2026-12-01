#!/usr/bin/env python3
"""Assemble an ortho-library/1 export from an ArtifactData dump (out_dir with chapters/, refs/, book/).

    python3 source/export_from_dump.py <dump-dir> <out.json>
"""
import glob, json, os, sys
from datetime import datetime, timezone
d, out = sys.argv[1:3]
load = lambda f: (lambda j: j.get("data", j))(json.load(open(f, encoding="utf-8")))
meta = load(os.path.join(d, "book", "meta.json"))
chs = []
for f in glob.glob(os.path.join(d, "chapters", "*.json")):
    c = load(f); c.setdefault("id", os.path.basename(f)[:-5]); chs.append(c)
refs = [load(f) for f in glob.glob(os.path.join(d, "refs", "*.json"))]
lib = {"format": "ortho-library/1", "exported": datetime.now(timezone.utc).isoformat(timespec="seconds"),
       "meta": meta["meta"], "parts": meta["parts"], "chapters": sorted(chs, key=lambda c: c["n"]), "refs": sorted(refs, key=lambda r: r["key"])}
json.dump(lib, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(chs), "chapters,", len(refs), "refs")
