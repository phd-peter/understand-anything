# Ownership Rehearsal Design

Date: 2026-06-10
Status: Draft
Source problem: `ai-report-name-responsibility.md`

## Product Thesis

AI makes polished output cheap. Polished output is not the same as human ownership.

The product helps a person convert AI-assisted material into something they can explain, defend, correct, and speak in their own words before they send it, present it, record it, or put their name on it.

Working category:

> Pre-accountability ownership rehearsal for AI outputs.

This is not a better summarizer. The first version must force active recall.

## Initial User

The first user is the founder/user:

- uses AI to draft English administrative responses and meeting material
- uses AI to summarize YouTube transcripts and source material
- wants to speak about AI-assisted material without freezing or hand-waving
- feels the risk of "알았겠거니 하고 넘어감"

The first external users to test should be people who use AI for outward-facing work:

- researchers preparing meeting answers
- consultants or operators preparing client-facing explanations
- creators preparing camera-facing scripts
- students or knowledge workers preparing oral explanations

## Core Use Case

The user has an AI-assisted artifact and an upcoming speaking moment:

- meeting with a boss or partner
- client or professor Q&A
- YouTube recording
- report review
- English email follow-up

They paste the source material and rehearse aloud for five minutes. The system checks whether they own the material well enough to speak or sign their name.

## MVP Flow

1. User pastes source material or AI-generated output.
2. User selects context: meeting, camera, email, report, or Q&A.
3. System extracts:
   - core claims
   - evidence or basis
   - assumptions
   - weak spots
   - likely questions
   - terms the user must define in plain language
4. User speaks for five minutes without reading.
5. System compares the spoken explanation to the source model.
6. System asks three context-specific follow-up questions.
7. System returns an ownership verdict.

Verdict options:

- Ready to say it.
- Almost ready, but fix these gaps.
- Do not put your name on this yet.

## Rubric

The first scoring rubric should not reward elegant wording. It should reward ownership.

- Claim coverage: did the user cover the important points?
- Causal understanding: did the user explain why, not just what?
- Evidence ownership: did the user mention sources, reasons, or basis?
- Gap honesty: did the user mark uncertainty instead of pretending?
- Question readiness: can the user answer likely follow-ups?
- Plain-language fluency: can the user explain without copied AI phrasing?

## Product Shape

Working name: OwnIt

Engineering scope update from `/plan-eng-review`:

The first build should not implement its own voice recorder, transcription, or realtime simulator. ChatGPT iPhone Voice Mode is the verification environment for the MVP. OwnIt starts as a TypeScript Node CLI that turns source material into a copy-ready Voice Packet:

- first-pass understanding packet
- ChatGPT Voice Mode setup prompt
- post-voice judge prompt
- final output prompt

This keeps the first product focused on the real contract: helping the user prepare, speak, and then judge whether they own the material.

Future web shape, after CLI validation:

- Left: source material and extracted model
- Center: rehearsal prompt and voice recorder
- Right: ownership report

The product should feel closer to a rehearsal room than a note app, but the first MVP gets there through ChatGPT Voice Mode instead of OwnIt-owned audio UX.

## Approaches Considered

### A. 5-Minute Ownership Rehearsal MVP

Fastest path. Paste material, speak for five minutes, get gap report and verdict.

This is the recommended approach because it directly tests the painful moment: whether the user can explain AI-assisted material in front of another person or a camera.

### B. Understanding Journal

Long-term system of source material, explanation attempts, gaps, and review schedules.

This may become valuable later, but it is too close to a note-taking app for the first version.

### C. Meeting/Camera Simulator

AI simulates the boss, client, professor, or audience and asks questions.

This should be included lightly inside Approach A as the final follow-up-question step. If it becomes the whole product too early, it may drift into generic presentation coaching.

## Open Questions

- Should the prototype be Korean-first, English-first, or bilingual?
- Should the source be AI output only, or any material the user needs to speak about?
- Should the user be allowed to read during rehearsal?
- Should feedback be strict or gentle?
- Which first external user group has the sharpest pain?

## Manual Test Before Building

Run the workflow manually twice before implementing the product:

1. One real AI-assisted work artifact, preferably an English administrative response.
2. One YouTube/transcript artifact that may become spoken content.

For each artifact:

1. Create a one-page speakable model: claims, evidence, assumptions, likely questions.
2. Record a five-minute explanation without reading.
3. Review the transcript or recording.
4. Mark every hand-wave, copied AI phrase, and unanswered "why."
5. Decide whether the artifact is ready to speak or needs another pass.

If this manual workflow does not reveal painful gaps, the product is probably not worth building. If it does, automate exactly this loop and nothing else.

## Landscape References

- Feynman AI: https://feynmanai.net/
- FeynmanLM: https://feynmanlm.com/
- SlideCoach: https://slidecoach.ai/en
- PresentCoach: https://arxiv.org/abs/2511.15253
- Chekkai: https://www.chekkai.com/
- learn-codebase: https://github.com/ktaletsk/learn-codebase
- OpenMAIC: https://openmaic.chat/
- OATutor: https://github.com/CAHLR/OATutor-LLM-Learner
- ReaderQuizzer: https://huda-lab.github.io/papers/reader-quizzer.pdf
