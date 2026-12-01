# Lembar Guru · GuruAide

**Let teachers teach. Let data connect.**

[Open in English](https://guruaide.vercel.app/?lang=en) · [Buka dalam Bahasa Indonesia](https://guruaide.vercel.app/?lang=id) · [README Bahasa Indonesia](README.id.md)

**Status, 1 December 2026:** technical release deployed; [remaining Devpost account steps](docs/submission-checklist.md). The 1:48 demo is ready.

![The supplied white-sweater paperwork-wall reference](assets/paperwork-wall.jpg)

Teacher records, class context, requirements and forms often live apart. Lembar Guru connects them with **Relate by Neo4j**: enter a fact once, reuse it across related documents, trace its source, and see which upstream information is missing. The detective-wall joke reflects the administrative experience we want to simplify.

## A concrete use case

The official 2023 teacher-observation annex explicitly carries the **goal, action, timing and support from Form C into Form D**. We expose those connections instead of asking for repeated typing.

| Reference | Purpose | Connection demonstrated |
|---|---|---|
| A | Observation preparation | Teacher, period, class, subject and focus |
| B | Observation record | Preparation context; notes/recommendations supplied by the principal |
| C | Follow-up plan | Reflection based on B; goal, action, timing and support |
| D | Follow-up reflection | Reuse four C fields; add completed action and observed results |

Try **Fill & Connect → Try fictional example**. C has one missing fact: timing. D also flags it through its dependency on C. Enter timing once and choose **Check Connections**; C becomes ready for worksheet review, while D keeps its genuinely outstanding action/reflection checks. Choose D to inspect the reused value and its **from C** origin.

The original reference pages are [included as a PDF](assets/forms/official-observation-forms-2023.pdf) with source page numbers and provenance. The app links the [current official workflow guide](https://pusatinformasi.ult.kemendikdasmen.go.id/hc/id/articles/40450728276889-Cara-Mengisi-Pelaksanaan-Praktik-Kinerja-Untuk-Guru), updated 14 July 2026. The PDF is labelled **2023 reference**, not presented as a verified current account screen.

## How Relate is used

- **Runtime:** pinned Relate 1.4.0, genuinely executing Cypher in a dedicated browser Web Worker via `@relate/relate-wasm`. Vercel hosts static assets.
- **Graph:** a case links a teacher, school, teaching assignment, 25 facts, four form templates, mapped fields, 24 requirements and two official sources. The synthetic graph has **98 nodes / 198 relationships**.
- **Queries:** `FormTemplate → DEPENDS_ON (0–3 hops) → FormTemplate → REQUIRES → Requirement → CHECKS → Fact` finds direct and upstream gaps. `HAS_FIELD → USES_FACT` supplies the draft. `CARRIED_FROM` preserves C-to-D field provenance.
- **Persistence:** the session graph is in memory. **Save on Device** persists the actual graph in browser OPFS, `opfs://lembarguru-v1`; the app restores saved facts after reload. A browser without OPFS can use the session demo and portable JSON export.
- **Inspectable native store:** [`examples/lembarguru-demo.rl`](examples/lembarguru-demo.rl) is a real, synthetic Relate single-file store. The native Node client reopens it in a new process.
- **Portability:** native `.rl` and browser OPFS are distinct layouts. The browser does not open the `.rl` fixture; both run the same seed/model/query code. JSON export/import transfers case facts between devices and rebuilds the graph against the app's bundled rules.
- **Why a graph:** this prototype learns and demonstrates multi-step dependency traversal, reuse and provenance. A relational database could also solve the task; no unmeasured performance advantage is claimed.

### Data, rules and forms remain separate

| Concern | File |
|---|---|
| Fictional input case | [examples/graph-case.synthetic.json](examples/graph-case.synthetic.json) |
| English fictional input | [examples/graph-case.synthetic.en.json](examples/graph-case.synthetic.en.json) |
| Versioned readiness requirements | [data/readiness-rules.json](data/readiness-rules.json) |
| Form field mappings and official provenance | [data/form-catalog.json](data/form-catalog.json) |
| Shared graph import and Cypher | [graph-core.js](graph-core.js) |
| Browser persistence and query adapter | [relate-worker.js](relate-worker.js) |
| Existing allowance diagnosis | [logic.js](logic.js) |

## Technical drawing: graph model

![Relate graph model, black lines on white](docs/diagrams/graph-model.svg)

[Diagram source and relationship definitions](docs/architecture.md)

## User flow

![User flow, with missing-information and human-review branches](docs/diagrams/user-flow.svg)

## Run and reproduce

Requires **Node.js 22 or newer**. No account, paid API, hosted database or teacher login is needed.

```sh
npm ci
npm run dev
# Open http://localhost:3000/?lang=en#graph

npm run check
# Syntax, existing diagnosis tests, real WASM/native graph tests, static build

npm run demo:inspect
# Reopen the committed .rl fixture in a fresh native process

npm run demo:store
# Regenerate only the explicitly synthetic fixture
```

`npm run build` copies the pinned WASM package into the static output. The downloadable source ZIP omits installed dependencies; run `npm ci` after extracting it. Configure Vercel to run `npm run build` and serve `dist/`. Browser WASM needs the narrowly scoped `wasm-unsafe-eval` CSP permission included in `vercel.json`; arbitrary JavaScript eval is not enabled.

## Demo and submission material

- [Watch the 1:48 captioned demo](https://guruaide.vercel.app/demo.html) · [Download MP4](https://guruaide.vercel.app/assets/demo/lembarguru-demo-en.mp4)
- [Demo script](docs/demo-script.md)
- [Submission text](docs/devpost-submission.md)
- [Completion and remaining submission steps](docs/submission-checklist.md)
- [Learning goals and deferred scope](docs/learning-goals.md)

## Boundaries, privacy and authorship

The generated outputs are **independent preparation worksheets**. Principal ratings remain with the authorised reviewer. This does not submit documents to government systems or determine entitlement, payment dates, student grades or official performance scores. The separate allowance helper prepares a source-based status inquiry; observation forms are not treated as proof that an allowance must be paid.

Changes persist only after **Save on Device**. Storage is local and not encrypted by this app. Clearing the saved graph does not delete downloaded files or clipboard contents. Language preference may be stored separately. No third-party analytics or runtime LLM API is used. Use fictional data for public demonstrations; do not enter national/employee IDs, bank details, passwords or pupil-level data.

GuruAide began on 27 November 2026; the Relate integration and bilingual Lembar Guru release were developed on 1 December 2026. AI coding assistance was used for implementation, translation, research, diagrams and documentation; it is not a runtime decision maker. The original rule/template prototype is reused and disclosed here.

Original code and original documentation: [MIT](LICENSE). Relate: Apache-2.0. Government references and the supplied third-party visual retain their own rights; see [third-party notices](THIRD_PARTY_NOTICES.md).
