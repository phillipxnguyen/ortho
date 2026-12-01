#!/usr/bin/env python3
"""Add the book's decision support to the clinic record app, without changing anything else in it.

    python3 source/make_clinic.py <clinic-record.html> <out.html>

Injects consult.js, the chapter list (id -> number, title) from data.js and clinic-bridge.js just
before </body>. The clinic app itself (its branding, prices, records) is never stored in this repo.
"""
import json, os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
src, out = sys.argv[1:3]
page = open(src, encoding="utf-8").read()
if "clinic-bridge" in page:
    sys.exit("This file already contains the bridge; start from the original clinic app.")
data = open(os.path.join(os.path.dirname(os.path.abspath(out)), "data.js"), encoding="utf-8").read()
book = json.loads(data[data.index("{"):data.rindex("}") + 1])
ch = {c["id"]: {"n": c["n"], "title": c["title"]} for c in book["chapters"]}
# links open in the same site when the app is served from it
safe = lambda js: js.replace("</script", "<\\/script")
consult = open(os.path.join(here, "consult.js"), encoding="utf-8").read()
bridge = open(os.path.join(here, "clinic-bridge.js"), encoding="utf-8").read()
inject = ("\n<!-- clinic-bridge: Clinical Orthodontics decision support -->\n"
          f"<script>{safe(consult)}</script>\n"
          f"<script>window.BOOK_CH = {json.dumps(ch, ensure_ascii=False)}; window.BOOK_URL = \"https://phillipxnguyen.github.io/ortho/\";</script>\n"
          f"<script>{safe(bridge)}</script>\n")
i = page.rfind("</body>")
if i < 0:
    sys.exit("No </body> in the clinic file.")
open(out, "w", encoding="utf-8").write(page[:i] + inject + page[i:])
print(f"wrote {out}: {len(ch)} chapters linked")
