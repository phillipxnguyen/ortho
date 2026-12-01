# Clinical Orthodontics

*From diagnosis to the last wire bend*: a clinical orthodontics textbook in English for dentists and orthodontic residents. It follows the clinician's way of working: diagnosis, the malocclusions one by one, appliances, treatment philosophies, wires and wire bending, mechanics by stage, interdisciplinary care and complications.

**Read it:** https://phillipxnguyen.github.io/ortho/

There is no build step for readers: the site is `index.html` with the book in `data.js`.

## Status

The outline is complete: 10 parts, 55 chapters, 283 planned sections. Chapters are being written; each one shows its status (Planned, Draft, Reviewed, Book-ready), and a planned chapter shows the sections it will cover.

## Contents

- **I · Foundations**: biology of tooth movement; craniofacial growth; development of the dentition; biomechanics.
- **II · Diagnosis and Treatment Planning**: examination; model and space analysis; radiographs and cephalometrics; from problem list to treatment plan.
- **III · The Malocclusions**: crowding; spacing; Class II/1; Class II/2; Class III; open bite; deep bite; posterior crossbite; anterior crossbite; impacted teeth; missing teeth; asymmetry; cleft lip and palate; the adult patient; sleep-disordered breathing.
- **IV · Appliances**: removable; functional; expansion, headgear and facemask; fixed appliances; self-ligating, lingual and aesthetic; clear aligners; TADs.
- **V · Treatment Philosophies**: Tweed; Begg and Tip-Edge; Ricketts bioprogressive; straight-wire (Andrews, Roth, MBT); Damon; Burstone segmented arch; others.
- **VI · Wires and Wire Bending**: materials and sequencing; instruments and basics; first-, second- and third-order bends; loops and springs; auxiliary arches; finishing bends.
- **VII · Treatment Mechanics by Stage**: levelling and alignment; space closure; elastics; finishing; retention and relapse.
- **VIII · Interdisciplinary Orthodontics**: orthognathic surgery; periodontics; restorative dentistry.
- **IX · Risks and Complications**: root resorption; demineralisation and other complications.
- **X · Appendices**: glossary A–Z; cephalometric norms and reference tables.

## The site

- **Contents as an archwire:** the home page draws every chapter as a bracket on an archwire, coloured by status (empty: planned, amber: draft, blue: reviewed, green: book-ready). Click a bracket to open the chapter. Below it, the contents by part, with a search that also looks inside section plans and chapter text.
- **Chapter pages:** an opener with the part, the chapter number, title and summary, then numbered sections (11.1, 11.2…) with a section list beside the text that follows your place. Clinical cases, step-by-step procedures (such as wire bends), clinical pearls, pitfalls, key points and evidence each have their own box; figures and tables are numbered; citations are numbered and listed at the end of the chapter.
- **References:** every source in one list; sources not yet checked against PubMed, the DOI or the publisher are marked *unverified*.
- Works on a phone, and in light and dark mode.

## How the book is made

The master copy lives in the **Ortho Library** app on claude.ai: the outline, each chapter's status, section plan and text (Markdown with a live preview in the book's own layout), and the references. Export the library and the site is rebuilt from it with `python3 source/make_web.py <ortho-library.json> .`. The chapter format is in `source/WRITING.md`.

Clinical content is for professional education and follows published guidance; it is not treatment advice for a particular patient.
