#!/usr/bin/env python3
"""Build the Library app page: inline render.js into library-app.html.

    python3 source/make_library.py <out.html>
"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
page = open(os.path.join(here, "library-app.html"), encoding="utf-8").read()
render = open(os.path.join(here, "render.js"), encoding="utf-8").read()
consult = open(os.path.join(here, "consult.js"), encoding="utf-8").read()
assert "/*RENDER*/" in page and "/*CONSULT*/" in page
safe = lambda js: js.replace("</script", "<\\/script")
open(sys.argv[1], "w", encoding="utf-8").write(page.replace("/*RENDER*/", safe(render)).replace("/*CONSULT*/", safe(consult)))
print("wrote", sys.argv[1])
