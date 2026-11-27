# Audio mixing patterns

## Separate intent before filtering

Write a small table for each story section:

| Section | Dialogue/humming | Location bed | External BGM |
|---|---:|---:|---:|
| Cold open | raised | natural/restrained | off |
| Main opening | stable | restrained | fade in |
| Restaurant | stable | lowered | unchanged |
| Ending | optional | chosen ambience | fade or resolve |

Use the table as the mix contract. Do not combine similarly named but
semantically different music sources.

## Humming cold open

A practical starting chain is:

`highpass → light compressor → gain → short fade`

Start around:

- high-pass: 60–90 Hz
- compression ratio: 1.5:1–2.5:1
- gain: 1.2×–1.6×
- fade: 0.12–0.25 seconds

Render and listen. Loudness normalization can change the final measured level,
so inspect the cold open relative to the first main-film dialogue, not only the
pre-normalization gain value.

## Restaurant entry

Use a 0.5–1.5 second ramp:

- external BGM: keep the established gain if the user says “BGM 不变”
- location bed: reduce enough to suppress venue music and reverberant clutter
- dialogue recovery: add only enough center/dialogue enhancement to restore
  intelligibility

Avoid strong dialogue isolation artifacts. If the source has no separable
stems, state that the result is perceptual attenuation rather than perfect
source separation.

## Quality checks

- Listen 2–3 seconds before and after each automation boundary.
- Measure short-window mean and peak levels for comparisons.
- Detect unintended silence, but allow intentional silent black transitions.
- Check the final encoded file, not only an intermediate mix.
- Pad or trim final audio so its duration matches the video timeline.
