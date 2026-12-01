# Writing a chapter

Audience: dentists and orthodontic residents. Clinical and evidence-based; British spelling; SI units; forces in grams (cN in brackets where useful).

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

Kinds: `CASE` (numbered clinical case), `STEPS` (numbered procedure, e.g. wire bending), `PEARL`, `PITFALL`, `KEY` (key points), `EVIDENCE`, `NOTE`, `DEFINITION`.

A good chapter usually follows: what the clinician must recognise → how to diagnose it → treatment options by age and severity, with their evidence → mechanics in detail → at least one clinical case → pitfalls → key points.
