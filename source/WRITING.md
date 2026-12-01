# Writing a chapter

Audience: dentists and orthodontic residents. Clinical and evidence-based; British spelling; SI units; forces in grams (cN in brackets where useful).

## Chapters are built on cases

A clinical chapter is built on two or three cases that look alike and have different causes, so that the reader learns to tell them apart. Theory appears inside a case, at the moment the case needs it. A short opening section ("Before the cases") gives only the facts every case uses; a closing section puts the cases side by side.

Each case follows the same path:

1. `> [!CASE]` the patient and their complaint, in their own words.
2. `### Records` with a `> [!FINDINGS]` table: every finding that matters, including the negative ones.
3. `### Analysis`: what each finding means, driven by `> [!ASK]` questions and `> [!SOURCE]` evidence.
4. `### Choosing the treatment`: the options, and why this one and not the others.
5. `### Treatment`: one `> [!STAGE]` per stage, titled `n · timing: what`, each with **Do:** (appliance, wire, force), **Why:** (what the step achieves and the mechanism) and **Watch for:** (the sign that it is going wrong).
6. `> [!LESSON]`: what this case teaches that the others do not.

Cases are constructed for teaching unless they are the user's own documented cases; a constructed case must be realistic and consistent with the sources it cites. Real cases (with consent and anonymised records) are welcome and replace constructed ones.

## How the book teaches

The book explains; it does not list. Each section works like a teacher reading a paper with a student who keeps asking why:

1. Start from something seen in the clinic (a sign, a finding, a problem).
2. Show what a source found, in a `[!SOURCE]` box: who, what was studied, what was found, with the numbers.
3. Ask the question a careful reader would ask next, in an `[!ASK]` box.
4. Answer it from mechanism: growth, eruption, forces, moments, anatomy. Work numbers out (convert degrees to millimetres, forces to moments) so the reader sees where they come from.
5. Draw the clinical consequence, then ask the next question.

Bullet lists are for steps, options and key points, not for explanation. Every number and every claim about a study comes from a source that has been checked; where the mechanism is an inference rather than a finding, say so.

```
> [!SOURCE] Padwa, Kaiser and Kaban (1997): at what angle does a cant become visible?
> Observers judged frontal photographs … Cants greater than 4° were recognised by more than 90% … [@padwa1997]

> [!ASK] What does 4° mean in millimetres at the teeth?

The cant is an angle across the width of the arch …
```

## Format

| Write | To get |
| --- | --- |
| `## Section title` | A numbered section (11.2). One per planned section. |
| `### Subheading`, `#### Minor heading` | Headings inside a section |
| `**bold**`, `*italic*`, `` `code` ``, `^sup^`, `~sub~` | Inline styles |
| `- item`, `1. item` (indent two spaces for a sub-item) | Lists |
| A pipe table, then `Table: Caption` on the next line | A numbered table (Table 11.1) |
| `![Caption](fig:what the drawing should show)` | A numbered figure still to be drawn |
| `![Caption](name.svg)` | A numbered figure from `figures/name.svg` |
| `[@key]`, `[@key1; @key2]` | Numbered citations, listed at the end of the chapter |
| `<!-- note -->` | A note that is not shown |

Diagrams (decision trees, sequences, comparisons) are written in [Mermaid](https://mermaid.js.org/) and numbered like figures. Put `Diagram: Caption` on the line after the block.

````
```mermaid
flowchart TD
  A[Class II division 1] --> B{Growing?}
  B -- Yes --> C[Functional appliance at peak growth]
  B -- No --> D{Severity}
  D -- Mild/moderate --> E[Camouflage]
  D -- Severe --> F[Surgery]
```
Diagram: Choosing treatment for Class II division 1
````

Use `flowchart TD` for decisions (diamonds `{…}` for questions, `-- Yes -->` for labelled branches) and `flowchart LR` for a sequence of steps. Keep labels short; no brackets or quotes inside a label.

Every chapter also has a **Builds on** list (the chapters a reader should know first). The site draws each chapter's links and a branch diagram of its sections automatically.

Boxes: every line starts with `>`; the first line names the kind and the title.

```
> [!CASE] A 12-year-old girl with a Class II division 1 malocclusion
> **Complaint:** …
> **Findings:** …
> **Plan:** …

> [!STEPS] Bending a T-loop
> 1. Mark the centre of the loop …
> 2. …
```

Kinds: `STAGE` (one treatment stage: Do, Why, Watch for), `FINDINGS` (the records of a case, usually a table), `LESSON` (what a case teaches), `ASK` (the reader's question; the title is the question), `SOURCE` (what a study found; the title names it), `CASE` (numbered clinical case; a constructed example says so in its title), `STEPS` (numbered procedure, e.g. wire bending), `PEARL`, `PITFALL`, `KEY` (key points), `EVIDENCE`, `NOTE`, `DEFINITION`.

A good chapter usually follows: what the clinician must recognise → how to diagnose it → treatment options by age and severity, with their evidence → mechanics in detail → at least one clinical case → pitfalls → key points.
