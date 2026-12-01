# Completion checklist · 1 December 2026

This checklist separates the technical release from the Devpost account submission.

## Technical release

- [x] Actual Relate WASM graph queries, not mocked results.
- [x] Synthetic native .rl graph created and reopened in a fresh process.
- [x] Separate facts, versioned requirements and form mappings.
- [x] Official form reference pages and current workflow source links.
- [x] ID/EN interface and source visual.
- [x] Missing-timing propagation from C to D, and changed-fact recomputation.
- [x] Browser OPFS save and reload restoration verified.
- [x] Editable draft downloaded during browser QA.
- [x] Mobile-width layout check.
- [x] Final full check/build after documentation.
- [x] GitHub main updated with diagrams and reproduction instructions.
- [x] Production deployment verified.
- [x] Captioned 1–2 minute demo created and checked.

## Verified release evidence

- Implementation commit: `5086e76a345f735c589a2e409cc6a9642c464616`.
- Production deployment: `dpl_4xuQhU2dHptUR77NPBXByVa312uS`, READY.
- Live site: https://guruaide.vercel.app/?lang=en
- Captioned demo: https://guruaide.vercel.app/demo.html — 108 seconds, 1920 × 1080, H.264.
- All 11 tests passed. Browser QA verified phone/tablet layout, native-store reopening, C-to-D field reuse, on-device save/reload, editable draft download and English allowance diagnosis.
- Production browser QA confirmed real Relate queries, a shared C/D timing edit, ID/EN switching and full demo playback.
- GitHub rendered the supplied visual and both technical diagrams successfully.
- The exact `lembarguru.vercel.app` alias was rejected by Vercel as already in use; the existing public URL remains authoritative.

## Remaining route to a submitted entry today

| Step | Owner | Estimate |
|---|---|---:|
| Add repository topics `relate` and optionally `relate-neo4j-hackathon` | Repository owner | 1 minute |
| Review the demo and add its video link in Devpost's supported format | Entrant | 3–5 minutes |
| Review the prepared text, team/profile, declarations and submit | Entrant | 5–10 minutes |

For topics: open the repository → **About** gear → **Topics** → add `relate` → Save. The connected code tool published the source but exposes no repository-settings mutation; the browser is signed out. Topic editing therefore remains an owner action. Do not share passwords or tokens in chat.

Use [the prepared submission text](devpost-submission.md). If the video field requires an external video provider, download the MP4 from the demo page and upload it to your chosen supported provider before pasting its URL.

## Final submission steps

- [ ] Repository topic `relate` present; `relate-neo4j-hackathon` recommended.
- [ ] Review the completed video and make it available through the Devpost-supported video field.
- [ ] Paste/review the prepared submission text and exact live/code/video links.
- [ ] Confirm entrant/team profile and any organiser declarations.
- [ ] Submit and verify the confirmation before the official deadline.

A working release does not itself create a Devpost entry or guarantee judging eligibility. The actual contest deadline is 11 December 2026 18:00 PST (12 December 09:00 WIB).
