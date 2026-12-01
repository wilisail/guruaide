# Devpost submission text

## Project name

Lembar Guru — connected teacher administration

## Elevator pitch

Connect teacher facts, requirements and real form references with Relate, so one fact can serve multiple documents and missing upstream information is visible.

## Inspiration

Teachers' main task is teaching. Administrative facts are often repeated across disconnected documents, and a missing piece from an earlier step can surface much later. The supplied paperwork-wall visual is a light-hearted way to recognise that experience.

## What it does

An Indonesian/English browser application models a fictional teacher, class, reporting period, form fields, completeness requirements and official sources. It maps the ministry's A–D observation reference forms, shows why information is missing, reuses common facts, and produces an editable preparation worksheet.

A concrete example is Form D reusing four fields from Form C. One missing follow-up timing value affects both. Enter it once and rerun the graph query to update both outputs. Completed action and reflection remain separate checks.

## How it is built

Relate 1.4.0 WebAssembly runs in a dedicated browser Worker. Parameterised Cypher traverses form dependencies, requirements, facts and provenance. Case data, rules and mappings are separate files. Browser OPFS saves the actual graph only on explicit request. The public repository includes an inspectable native .rl store and tests that reopen it in a fresh process.

Vercel hosts static assets. There is no paid runtime API, remote teacher-record database or required signup. Existing allowance inquiry logic and a planning worksheet are retained.

## What we learned

We learned to model and traverse multi-step dependencies; distinguish evidence from planned action; reuse facts without duplicating inputs; handle browser storage separately from native persistence; and make source versions and human review visible.

## Limitations and next steps

The source PDF is clearly labelled as a 2023 reference, with a current official workflow guide linked alongside it. Generated drafts are independent worksheets. Official account options and programme-specific requirements need validation with teachers and relevant domain experts. No official score, allowance eligibility, payment date or automatic submission is claimed.

## AI and reused material disclosure

GuruAide started on 27 November 2026. The original rule/template prototype is reused. The Relate integration, bilingual Lembar Guru interface and submission package were developed on 1 December 2026. AI assistance was used for coding, research, translation, diagrams and documentation. Runtime checks are deterministic and execute through Relate; no runtime language model is required.

Third-party material is described in THIRD_PARTY_NOTICES.md. Original code is MIT licensed; Relate is Apache-2.0 licensed.

## Links

- English demo: https://guruaide.vercel.app/?lang=en
- Indonesian demo: https://guruaide.vercel.app/?lang=id
- Code: https://github.com/wilisail/guruaide
- Store: examples/lembarguru-demo.rl
- Captioned demo page: https://guruaide.vercel.app/demo.html
- Downloadable MP4: https://guruaide.vercel.app/assets/demo/lembarguru-demo-en.mp4
- If the video field requires an external video provider, upload this MP4 to a supported provider and use its URL.
