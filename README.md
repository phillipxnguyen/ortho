# Clinical Orthodontics

*From diagnosis to the last wire bend*: a clinical orthodontics textbook in English for dentists and orthodontic residents. Clinical chapters are built on cases: two or three patients who look alike but differ in cause, each followed from records through analysis and the choice of treatment to every stage of treatment, with what is done, why, and what to watch for. It teaches the way a good clinical teacher does: each section starts from what is seen in the clinic, shows what the research found, then takes the reader's next question ("why?") and answers it from mechanism, with the numbers worked out. It follows the clinician's way of working: diagnosis, the malocclusions one by one, appliances, treatment philosophies, wires and wire bending, mechanics by stage, interdisciplinary care and complications.

**Read it:** https://phillipxnguyen.github.io/ortho/

There is no build step for readers: the site is `index.html` with the book in `data.js`.

## Status

The outline is complete: 10 parts and 57 chapters. Written so far (drafts): chapter 17, *Scissor Bite*, and chapter 22, *Canted Occlusal Plane*. Chapters are being written; each one shows its status (Planned, Draft, Reviewed, Book-ready), and a planned chapter shows the sections it will cover.

## Contents

- **I · Foundations**: biology of tooth movement; craniofacial growth; development of the dentition; biomechanics.
- **II · Diagnosis and Treatment Planning**: examination; model and space analysis; radiographs and cephalometrics; from problem list to treatment plan.
- **III · The Malocclusions**: crowding; spacing; Class II/1; Class II/2; Class III; open bite; deep bite; posterior crossbite; scissor bite (including the dragon helix and Brodie bite); anterior crossbite; impacted teeth; missing teeth; asymmetry; canted occlusal plane (including mandibular lateral displacement); cleft lip and palate; the adult patient; sleep-disordered breathing.
- **IV · Appliances**: removable; functional; expansion, headgear and facemask; fixed appliances; self-ligating, lingual and aesthetic; clear aligners; TADs.
- **V · Treatment Philosophies**: Tweed; Begg and Tip-Edge; Ricketts bioprogressive; straight-wire (Andrews, Roth, MBT); Damon; Burstone segmented arch; others.
- **VI · Wires and Wire Bending**: materials and sequencing; instruments and basics; first-, second- and third-order bends; loops and springs; auxiliary arches; finishing bends.
- **VII · Treatment Mechanics by Stage**: levelling and alignment; space closure; elastics; finishing; retention and relapse.
- **VIII · Interdisciplinary Orthodontics**: orthognathic surgery; periodontics; restorative dentistry.
- **IX · Risks and Complications**: root resorption; demineralisation and other complications.
- **X · Appendices**: glossary A–Z; cephalometric norms and reference tables.

## The site

- **Cover and contents:** the home page opens like a book cover, navy with a line drawing of an upper arch with brackets and archwire, and buttons to start reading or open the map. The site's mark is an open book with an archwire across its pages, also used as the browser icon (`icon.svg`). Below, each part is a card in its own colour (every part of the book has one, carried through its chapters) listing its chapters; written chapters show their summary and status. A search also looks inside section plans and chapter text.
- **Chapter openers:** each chapter opens on a band in its part's colour with the chapter number, title, summary, status and reading time; a thin bar at the top of the window shows how far through the chapter you are.
- **Chapter pages:** a plain textbook layout in Source Serif and Source Sans: the chapter number, title, part and summary, then numbered sections (11.1, 11.2…) with a section list beside the text that follows your place. Each case has its records in a findings table, its treatment as a timeline of stages (Do, Why, Watch for), and ends with what the case teaches. Two kinds of box carry the reasoning: “What the source says” (a study, what it did and what it found) and “The reader asks” (the next question, answered in the text that follows). Clinical cases, step-by-step procedures (such as wire bends), clinical pearls, pitfalls, key points and evidence each have their own box; figures and tables are numbered; citations are numbered and listed at the end of the chapter.
- **Map:** the clinical pathway through the book as a flowchart (examination → records → problem list → malocclusion → appliance and philosophy → wires → levelling → space closure → elastics → finishing → retention, with surgery, periodontics and risks where they come in), and a branch diagram of each part. Click a box to open its chapter.
- **Chapter maps:** every chapter opens with the chapters it builds on and the ones that lead on from it, drawn as a small flowchart, and a branch diagram of its sections. Chapters can hold their own decision trees and sequences, numbered as diagrams.
- **References:** every source in one list; sources not yet checked against PubMed, the DOI or the publisher are marked *unverified*.
- Works on a phone, and in light and dark mode.

## Case record

**Case record** in the site's menu opens the clinic record app (`case.html`): write the record, export it as PowerPoint (4:3 or 16:9) and Word, print, back up and restore, in Vietnamese or English. Records and photos stay in that browser. It opens inside the site, under the book's menu. You work in English; PowerPoint, Word and print exports come out in Vietnamese. Its toolbar adds **Decision support**, which reads the record as it is written and shows the likely diagnoses, what to record next to tell them apart, the safety net and the treatment options with their reasons, linked to the book.

## From the clinic record

The clinic's own record app (used to write the record and export it as PowerPoint and Word) can carry the book's decision support: `source/make_clinic.py` adds a "Decision support" button that reads the record being written and shows the likely diagnoses, the questions still open, the safety net and the options, linked to the book. It also exports an anonymised case (structured clinical fields only, age instead of birth date; no identity, free text or photos) that the Case record page and the Library import. Both also import the clinic app's own backup file and leave out the identity on the way in. One record, written once, serves the clinic, the decision support and the book.

## Case consult (in the Library)

The Library app has a **Cases** view for clinicians. It works diagnosis-first: enter the striking findings (and measurements if you have them); the panel beside the record updates as you go with the likely diagnoses and the findings behind each, only the differential questions that could still change the diagnosis or the plan (answerable in place), a safety net (TMJ, periodontium, medical history, root resorption), and treatment options with their reasons, each linked to the chapter and case in the book that teaches it. "Analyse" asks Claude to reason over the record and the linked chapters in the book's style. Records use a patient code, are saved privately per account, and can be turned into a case draft for a chapter.

## How the book is made

The master copy lives in the **Ortho Library** app on claude.ai, where the authors and Claude work on the same data: everyone sees each other's changes as they are made, and each chapter shows when and by whom it was last edited. It holds the outline, the links between chapters (“Builds on”), each chapter's status, section plan and text (Markdown with a live preview in the book's own layout), and the references. Export the library and the site is rebuilt from it with `python3 source/make_web.py <ortho-library.json> .`. The chapter format is in `source/WRITING.md`.

Diagrams are drawn with Mermaid (MIT licence), kept in `vendor/`.

Clinical content is for professional education and follows published guidance; it is not treatment advice for a particular patient.
