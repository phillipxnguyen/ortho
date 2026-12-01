#!/usr/bin/env python3
"""Turn source/outline.md into a Library export (JSON) to seed the Library app.

    python3 source/outline_to_library.py source/outline.md source/library.json
"""
import json, os, re, sys
from datetime import datetime, timezone

def parse(text):
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    meta = {"title": "Clinical Orthodontics", "subtitle": "", "author": "", "edition": "First edition"}
    parts, chapters = [], []
    title_seen = False
    for line in text.splitlines():
        if m := re.match(r"^# ([IVXL]+) \| (.+)$", line):
            parts.append({"id": f"p{len(parts)+1}", "n": m[1], "title": m[2].strip()})
        elif m := re.match(r"^# (.+)$", line):
            meta["title"] = m[1].strip(); title_seen = True
        elif m := re.match(r"^## (\d+) \| (.+)$", line):
            n = int(m[1])
            chapters.append({"id": f"c{n:02d}", "part": parts[-1]["id"], "n": n, "title": m[2].strip(),
                             "summary": "", "status": "planned", "sections": [], "markdown": "", "updated": ""})
        elif m := re.match(r"^## (.+)$", line):
            if not chapters: meta["subtitle"] = m[1].strip()
        elif m := re.match(r"^> (.+)$", line):
            chapters[-1]["summary"] = (chapters[-1]["summary"] + " " + m[1].strip()).strip()
        elif m := re.match(r"^- \*\*(.+?)\*\*:?\s*(.*)$", line):
            t = m[1].rstrip(".:")
            chapters[-1]["sections"].append({"title": t, "plan": m[2].strip()})
    return meta, parts, chapters

REFS = [
    {"key": "proffit2019", "cite": "Proffit WR, Fields HW, Larson BE, Sarver DM. *Contemporary Orthodontics*. 6th ed. Philadelphia: Elsevier; 2019.", "doi": "", "url": "", "verified": False, "note": "Core textbook"},
    {"key": "graber2017", "cite": "Graber LW, Vanarsdall RL, Vig KWL, Huang GJ, eds. *Orthodontics: Current Principles and Techniques*. 6th ed. St Louis: Elsevier; 2017.", "doi": "", "url": "", "verified": False, "note": "Core textbook"},
    {"key": "nanda2015", "cite": "Nanda R, ed. *Esthetics and Biomechanics in Orthodontics*. 2nd ed. St Louis: Elsevier Saunders; 2015.", "doi": "", "url": "", "verified": False, "note": "Biomechanics"},
    {"key": "burstone2015", "cite": "Burstone CJ, Choy K. *The Biomechanical Foundation of Clinical Orthodontics*. Chicago: Quintessence; 2015.", "doi": "", "url": "", "verified": False, "note": "Biomechanics, segmented arch"},
    {"key": "mclaughlin2001", "cite": "McLaughlin RP, Bennett JC, Trevisi HJ. *Systemized Orthodontic Treatment Mechanics*. St Louis: Mosby; 2001.", "doi": "", "url": "", "verified": False, "note": "MBT"},
    {"key": "andrews1972", "cite": "Andrews LF. The six keys to normal occlusion. *Am J Orthod*. 1972;62(3):296-309.", "doi": "10.1016/s0002-9416(72)90268-0", "url": "", "verified": False, "note": "Six keys"},
]

def main(src, dst):
    meta, parts, chapters = parse(open(src, encoding="utf-8").read())
    rel = os.path.join(os.path.dirname(os.path.abspath(__file__)), "relations.json")
    if os.path.exists(rel):
        links = json.load(open(rel))
        for c in chapters: c["builds_on"] = links.get(c["id"], [])
    lib = {"format": "ortho-library/1", "exported": datetime.now(timezone.utc).isoformat(timespec="seconds"),
           "meta": meta, "parts": parts, "chapters": chapters, "refs": REFS}
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(lib, f, ensure_ascii=False, indent=1)
    print(f"{len(parts)} parts, {len(chapters)} chapters, {sum(len(c['sections']) for c in chapters)} sections -> {dst}")

if __name__ == "__main__":
    main(*sys.argv[1:3])
