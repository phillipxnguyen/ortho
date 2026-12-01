# Clinical Orthodontics

The site publishes the textbook *Clinical Orthodontics: From diagnosis to the last wire bend*, a clinical orthodontics book in English for dentists and orthodontic residents. It is served by GitHub Pages from `main` at https://phillipxnguyen.github.io/ortho/. `README.md` documents what readers see.

The master copy of the book lives in the user's **Ortho Library** artifact on claude.ai (https://claude.ai/artifact/BwEAecM5q3eyVGAy9RAgVx): outline, chapter status, chapter text and references, in its database (`book/meta`, `chapters/<id>`, `refs/<key>`). This repo is a published snapshot.

## Files

- `index.html`: the reading site. Loads `render.js` and `data.js`.
- `case.html`: the Case record (the clinic record app with decision support). Built, never hand-edited.
- `render.js`: the Markdown renderer shared by the site and the Library app. Edit `source/render.js`; the build copies it.
- `data.js`: the book. Built, never hand-edited.
- `source/library.json`: the last Library export the site was built from.
- `source/chapters/*.md`: each written chapter as Markdown, written by the build so the text can be read and diffed.
- `source/export_from_dump.py`: turns an `ArtifactData` dump (`out_dir` of `chapters`, `refs`, `book`) into an export for `make_web.py`.
- `source/outline.md`: the original outline, used once to seed the Library. The Library is now the master.
- `source/consult.js`: the case consult engine (record schema, rules, safety net), inlined into the Library app by `make_library.py`. Rules link to chapters by id and section index. Keep each option's "why" consistent with the chapter it links to.
- `source/clinic-bridge.js` and `source/make_clinic.py`: add the book's decision support to the user's clinic record app (`python3 source/make_clinic.py <clinic-record.html> <out.html>`). The bridge only reads the app's record (`REC.f`), adds a "Decision support" panel and an anonymised export, and leaves writing, saving and the PPTX/DOCX exports untouched. The user chose to publish their clinic app (with the clinic branding) on the site: `source/clinic-app.html` is the original, `case.html` is built from it by `make_web.py` (through `make_clinic.py`) and is the site's Case record. Never edit `case.html` by hand; to change the clinic app, replace `source/clinic-app.html` with the user's new version. The app opens inside the site (`#case`, an iframe under the book's menu); the bridge sets it to English for working and switches to Vietnamese for PPTX, DOCX and print.
- `source/library-app.html`: the Library app; `python3 source/make_library.py <out.html>` inlines `render.js` and the result is published to the Library artifact's URL.
- `source/WRITING.md`: the chapter format.
- `source/relations.json`: the first set of chapter links; the Library's `builds_on` field is now the master.
- `vendor/mermaid.min.js`: Mermaid 10.9.1 (MIT), loaded by the site only on pages with diagrams. The Library app loads the same version from jsdelivr.

## Rules

- **Rebuild, don't hand-edit `data.js`.** Read the Library (export file from the user, or `ArtifactData` list of `chapters`, `refs` and `book/meta`), write it as an `ortho-library/1` JSON file, then run `python3 source/make_web.py <export.json> .`.
- **The Library is shared work.** The user (and anyone they share it with) edits it at the same time as you. Read before you write and pin every write with `if_version`; if a write is refused, re-read and merge rather than overwrite. Chapters record `updated_by` (an opaque user id) and `updated`; never store names.
- **Changes to content go to the Library first** (with `ArtifactData`, pinned to the version read), then the site is rebuilt from it. Never let the repo and the Library drift apart.
- **The Library app and the site share `source/render.js`.** After changing it, rebuild both: `make_web.py` for the site and `make_library.py` + publish for the Library.
- **Chapters are built on cases.** Two or three cases per clinical chapter that look alike and differ in cause; each goes Records (`[!FINDINGS]`) → Analysis → Choosing the treatment → Treatment (`[!STAGE]` boxes with Do / Why / Watch for) → `[!LESSON]`. Theory appears inside the case that needs it. See "Chapters are built on cases" in `source/WRITING.md`; chapter 21 is the model.
- **Clinical chapters are chairside protocols.** Show how to do it: settings (`> [!SETUP]` tables: screw, site, angle, force, wire, hook, elastics), steps (`> [!PROTOCOL]`), what to check, and fixes (`> [!FIX]` "If → Then"); one line of why per step. Chapter 32 (miniscrews) is the model. Theory only as much as a step needs.
- **The book explains, it does not list.** Write each section as a teacher walking a reader through a source: the clinical observation, what the source found (`> [!SOURCE]`), the reader's next question (`> [!ASK]`), the answer from mechanism with the numbers worked out, the clinical consequence. See "How the book teaches" in `source/WRITING.md`. Say when a mechanism is inferred rather than shown.
- **Chapter ids are stable, numbers are not.** Chapters are linked by id (`builds_on`, the pathway on the Map); renumbering only changes `n`. In chapter text, refer to other chapters by name ("the chapter on the canted occlusal plane"), not by number, except for chapters 1–16, which come before any insertion so far. A new chapter gets a new id (e.g. `c20b`) and later chapters' `n` move up.
- **Record what the clinician records; do not convert or assume.** Overbite stays in % (as the clinic records it); deep bite and open bite are the doctor's yes/no, with OB % shown as evidence; occlusal cant and chin deviation are yes/no by side unless a measurement is given, and the engine never asks for a measurement the clinic does not take.
- **Clinic records cross into the book only anonymised.** `consult.js` reads the clinic app through an allow-list of structured clinical fields (`CLINIC_ALLOW`), converts birth date to age, and drops names, ID numbers, addresses, phones, guardians, hospital numbers, free text and photos. Keep it an allow-list; never widen it to free-text fields. Teaching use needs the patient's consent.
- **Case records are private patient data.** The Library's "Cases" view stores records as `case-…` documents in the private collection `data/users/<id>`, private to each user; never read, copy or seed them, never put them in the repo, and use a patient code, not a name. Records reach Claude only when the user presses "Analyse". The book, the Library and the consult are English only.
- **Searching and checking sources:** this repo's cloud environment ("ortho") allows `eutils.ncbi.nlm.nih.gov` (PubMed) and `api.crossref.org`. Read the abstract before citing a finding.
- **Chapters follow `source/WRITING.md`.** Sections are `##`, boxes are `> [!CASE]`, `> [!STEPS]`, `> [!PEARL]`, `> [!PITFALL]`, `> [!KEY]`, `> [!EVIDENCE]`; figures `![caption](fig:…)` until drawn; citations `[@key]`.
- **Every clinical statement needs a source.** Add each source to the Library's references in the same change. Check every citation (authors, year, title, journal, volume, pages, DOI) against PubMed, the DOI or the publisher before marking it `verified: true`; never invent one. The six starter references were written from memory and are unverified.
- **Clinical accuracy over coverage.** Use current guidelines and systematic reviews where they exist; say when evidence is weak or disputed; give numbers (forces, wire sizes, angles) with their source.
- Keep `README.md` (chapter list and features) in step with every user-visible change.
