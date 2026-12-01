# Clinical Orthodontics

The site publishes the textbook *Clinical Orthodontics: From diagnosis to the last wire bend*, a clinical orthodontics book in English for dentists and orthodontic residents. It is served by GitHub Pages from `main` at https://phillipxnguyen.github.io/ortho/. `README.md` documents what readers see.

The master copy of the book lives in the user's **Ortho Library** artifact on claude.ai (https://claude.ai/artifact/BwEAecM5q3eyVGAy9RAgVx): outline, chapter status, chapter text and references, in its database (`book/meta`, `chapters/<id>`, `refs/<key>`). This repo is a published snapshot.

## Files

- `index.html`: the reading site. Loads `render.js` and `data.js`.
- `render.js`: the Markdown renderer shared by the site and the Library app. Edit `source/render.js`; the build copies it.
- `data.js`: the book. Built, never hand-edited.
- `source/library.json`: the last Library export the site was built from.
- `source/chapters/*.md`: each written chapter as Markdown, written by the build so the text can be read and diffed.
- `source/outline.md`: the original outline, used once to seed the Library. The Library is now the master.
- `source/library-app.html`: the Library app; `python3 source/make_library.py <out.html>` inlines `render.js` and the result is published to the Library artifact's URL.
- `source/WRITING.md`: the chapter format.
- `source/relations.json`: the first set of chapter links; the Library's `builds_on` field is now the master.
- `vendor/mermaid.min.js`: Mermaid 10.9.1 (MIT), loaded by the site only on pages with diagrams. The Library app loads the same version from jsdelivr.

## Rules

- **Rebuild, don't hand-edit `data.js`.** Read the Library (export file from the user, or `ArtifactData` list of `chapters`, `refs` and `book/meta`), write it as an `ortho-library/1` JSON file, then run `python3 source/make_web.py <export.json> .`.
- **The Library is shared work.** The user (and anyone they share it with) edits it at the same time as you. Read before you write and pin every write with `if_version`; if a write is refused, re-read and merge rather than overwrite. Chapters record `updated_by` (an opaque user id) and `updated`; never store names.
- **Changes to content go to the Library first** (with `ArtifactData`, pinned to the version read), then the site is rebuilt from it. Never let the repo and the Library drift apart.
- **The Library app and the site share `source/render.js`.** After changing it, rebuild both: `make_web.py` for the site and `make_library.py` + publish for the Library.
- **Chapters follow `source/WRITING.md`.** Sections are `##`, boxes are `> [!CASE]`, `> [!STEPS]`, `> [!PEARL]`, `> [!PITFALL]`, `> [!KEY]`, `> [!EVIDENCE]`; figures `![caption](fig:…)` until drawn; citations `[@key]`.
- **Every clinical statement needs a source.** Add each source to the Library's references in the same change. Check every citation (authors, year, title, journal, volume, pages, DOI) against PubMed, the DOI or the publisher before marking it `verified: true`; never invent one. The six starter references were written from memory and are unverified.
- **Clinical accuracy over coverage.** Use current guidelines and systematic reviews where they exist; say when evidence is weak or disputed; give numbers (forces, wire sizes, angles) with their source.
- Keep `README.md` (chapter list and features) in step with every user-visible change.
