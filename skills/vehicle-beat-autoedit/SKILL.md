---
name: vehicle-beat-autoedit
description: Turn local motorcycle, car, cycling, road-trip, racing, and other vehicle footage plus supplied music into a beat-synced, source-grounded, verified short video. Use when the user asks to 剪摩托车卡点视频、汽车卡点、骑行混剪、车辆宣传短片、按 BGM 节拍剪车、处理 Insta360 车载素材, or requests autonomous shot selection, 360 reframe, beat mapping, versioned rendering, QA, and delivery.
---

# Vehicle Beat AutoEdit

Create rhythm-led vehicle edits in which motion direction, vehicle presence,
road geometry, viewpoint, and musical accents stay coherent. Support
motorcycles, cars, bicycles, karts, boats, and other moving vehicles. Keep
originals immutable and preserve each accepted version.

## Establish the run contract

Extract:

- exact source scope and missing-file policy
- vehicle type and visual priority: driver/rider, vehicle, road, or environment
- supplied BGM and authorized duration
- target platform, duration, dimensions, aspect ratio, and frame rate
- requested intensity, opening action, ending, and locked prior-version fields
- whether sources require 360-degree reframing

Ask only when a source, music file, high-impact creative choice, credential,
destructive overwrite, or publication permission cannot be discovered.

## Inspect all selected footage

1. Read project instructions and inspect local source files.
2. Record metadata, streams, duration, frame rate, resolution, lens layout, and
   duplicate candidates.
3. Sample the entire selected range using contact sheets and targeted clips.
4. Classify shots by:
   - driver/rider-facing, vehicle detail, road-facing, chase, cabin, and wide
   - moving, preparation, start, acceleration, turn, pass, stop, and arrival
   - day, night, rain, tunnel, city, mountain, highway, and countryside
   - stability, stitching quality, motion blur, occlusion, and composition
5. Put derivatives in a versioned run folder.

For 360-degree footage, design the viewpoint before ordinary editing. Inspect
usable streams and reframe the spherical source; do not treat it as a fixed
flat clip.

Read [references/vehicle-edit-profile.md](references/vehicle-edit-profile.md)
when the user supplies no more specific style.

## Analyze music

1. Preserve the supplied track and inspect duration, sample rate, channels, and
   tags.
2. Detect BPM, onset peaks, downbeats, sections, and accent strength.
3. Choose an integer-beat shot grid that fits the target duration.
4. Quantize visual cuts to timeline frames on detected beats.
5. Use stronger accents for motion changes, viewpoint switches, passes, turns,
   reveals, and speed ramps.

Do not call an arbitrary drum loop a finished BGM. Use only music supplied or
explicitly authorized by the user.

## Build a source-grounded blueprint

Record for each shot:

- source path and exact source in/out
- timeline start/end frame and mapped beat
- vehicle type, viewpoint, movement direction, and story function
- speed and transition
- for 360 sources: stream, projection, yaw, pitch, roll, and FOV
- light, weather, location, subject anchor, and rejection notes

Audit before rendering:

- target duration and ratio are correct
- source ranges exist and do not accidentally repeat
- all intended cuts map to the beat grid
- motion direction and horizon remain coherent
- vehicle/driver anchors do not jump distractingly
- unsafe, unclear, cluttered, stitched, or technically broken frames are absent
- preparation footage does not reappear after the driving montage starts
- opening, information blocks, and ending satisfy the brief

## Edit vehicle rhythm

Use preparation or ignition as a short hook when available. Start the formal
beat montage when the vehicle begins moving.

Alternate viewpoint blocks deliberately:

- road or route establishes speed and direction
- vehicle/driver shots restore identity
- detail shots punctuate accents
- wide environment shots create release

Within a block, keep the main anchor stable while changing background, weather,
location, or light. Use one-, two-, and occasionally three-beat shots according
to accent strength. Do not add speed ramps or transitions merely because they
are available.

For cars, prioritize body lines, wheels, cabin gestures, road position, and
clean passes. For motorcycles and bicycles, preserve believable rider posture,
machine proportions, visor/helmet continuity, and safe gestures.

## Honor change-only revisions

When the user says “其他不变,” compare this identity signature for every shot:

`source + in/out + order + viewpoint + projection + yaw/pitch/roll + FOV + color + block`

Change only authorized fields such as music, cut duration, or a named shot.
Keep the accepted delivery and create a new version.

## Render and verify

Verify the encoded final file:

- playable output exists
- expected duration, frame count, dimensions, aspect ratio, and frame rate
- expected audio codec, sample rate, channels, and loudness
- full decode reports zero errors
- no unintended black or silence events
- cut timestamps match detected beats
- measured final audio offset is ideally 0 ms and within one analysis hop after
  codec compensation
- configured fades and speed ramps are present and visually clean
- contact sheets preserve vehicle, road, driver/rider, and motion continuity

Correct every failed check and rerun it before delivery.

## Deliver

Return:

1. the playable video from its absolute local path
2. duration, format, BPM, cut count, and measured sync
3. links to contact sheets and the verification report
4. what changed and what remained locked

Do not claim completion when verification was skipped or failed.
