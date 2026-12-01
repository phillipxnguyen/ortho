#!/usr/bin/env python3
"""Build the site from a Library export.

    python3 source/make_web.py <ortho-library.json> .

Writes data.js (the book for index.html), copies render.js next to it,
keeps the export as source/library.json and writes each chapter as
source/chapters/NN-slug.md so the text can be read and diffed on GitHub.
"""
import json, os, re, shutil, sys

def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:48]

def main(src, out):
    lib = json.load(open(src, encoding="utf-8"))
    assert lib.get("format", "").startswith("ortho-library/"), "not an ortho-library export"
    lib["chapters"].sort(key=lambda c: c["n"])
    here = os.path.dirname(os.path.abspath(__file__))
    if os.path.abspath(src) != os.path.join(here, "library.json"):
        shutil.copyfile(src, os.path.join(here, "library.json"))
    chdir = os.path.join(here, "chapters")
    os.makedirs(chdir, exist_ok=True)
    for f in os.listdir(chdir):
        if f.endswith(".md"): os.remove(os.path.join(chdir, f))
    written = 0
    for c in lib["chapters"]:
        if not (c.get("markdown") or "").strip(): continue
        written += 1
        with open(os.path.join(chdir, f"{c['n']:02d}-{slug(c['title'])}.md"), "w", encoding="utf-8") as f:
            f.write(f"# {c['n']}. {c['title']}\n\n> {c.get('summary','')}\n\n<!-- status: {c.get('status')} -->\n\n{c['markdown'].strip()}\n")
    with open(os.path.join(out, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.ORTHO = ")
        json.dump(lib, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    shutil.copyfile(os.path.join(here, "render.js"), os.path.join(out, "render.js"))
    shutil.copyfile(os.path.join(here, "consult.js"), os.path.join(out, "consult.js"))
    clinic = os.path.join(here, "clinic-app.html")
    if os.path.exists(clinic):
        import subprocess
        subprocess.run([sys.executable, os.path.join(here, "make_clinic.py"), clinic, os.path.join(out, "case.html")], check=True)
    st = {}
    for c in lib["chapters"]: st[c.get("status", "planned")] = st.get(c.get("status", "planned"), 0) + 1
    print(f"{len(lib['chapters'])} chapters ({', '.join(f'{v} {k}' for k, v in st.items())}), {written} with text, {len(lib.get('refs', []))} references")

if __name__ == "__main__":
    main(*sys.argv[1:3])
