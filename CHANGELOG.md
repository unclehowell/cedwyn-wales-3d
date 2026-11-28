## 0.12.2 — complete event narration (28 Nov 2026)

- Narrates the entire catalogue description for each year, rather than only the first two sentences / 360 characters.
- Raises the voice Worker description allowance to 1,400 characters (all current event descriptions fit).
- Changes the audio cache key to a SHA-256 hash of the complete narration text, preventing previously cached short clips from being replayed.
- Keeps the event progression locked to the actual audio `ended` event; 5× changes travel pacing but cannot skip spoken details.

## 0.12.1 — narration, mobile transport and historical-count qualification (28 Nov 2026)

- Tightens the illustrated guide's mouth envelope response to reduce visible lag against the narration waveform.
- Clears pending narration and unloads the active clip when automatic narration is switched off.
- Adds mobile transport-bar width guards for the chronology and Options control.
- Qualifies the Stewart-plan count: 44 reconstructed outlines from up to 59 apparent c.1824 Stewart-plan references; the numbering is provisional and must not be presented as 59 confirmed parcels. Records the possible 30/50 handwriting ambiguity.
