# EyeKit — Your Eyes, Sorted

**Live:** https://abhiramunni.github.io/eyekit/

Your eyes work all day. Give them twenty seconds. EyeKit is a screen-tired-eye companion in a single file: a 20-20-20 break timer, a two-minute strain check, a quick near-vision self-check, a daily eye-care list, a 7-day strain diary, a screen-setup checker, and plain-words guides — all on your device, no account, no server.

## What it does

- **20-20-20 timer** — 20 minutes of focus, then a 20-second look-away break. Big progress ring, start/pause/reset, breaks counted per day, streak of days with at least one completed break.
- **Strain check** — five symptoms (dry/gritty, tired/heavy, headache behind the eyes, blurry after screens, red/watery), four levels each, scored 0–15 with a plain-words verdict: Feeling fine (0–3), A bit tired (4–7), Strained (8–11), Get checked soon (12–15). Saves to the diary.
- **Vision self-check** — five lines of decreasing size (28 / 22 / 18 / 14 / 11 px) read at arm's length; tap the smallest line readable comfortably for an indicative near-vision band. Clearly labelled as *not* a medical test.
- **Today's eye care** — eight-item checklist (20-20-20 break, slow blinks, window gaze, water, matched brightness, clean glasses, daylight, screens off 30 min before bed) with a progress ring. The timer ticks the first item off for you.
- **Strain diary** — 7-day strip of strain scores, log-today button, sample days removable.
- **Screen setup checker** — six checks (distance 50–70 cm, top of screen at eye level, brightness matched to the room, text big enough, night mode after sunset, glasses clean and prescription current) with a score and the numbers explained in plain words.
- **Glasses, contacts & drops** — care cards for each, plus a red-flag card: sudden vision loss, burst of flashes/floaters, real eye pain, redness over 2 days, double vision, injury or chemical splash — see a doctor the same day.
- **Six plain-language guides** — the 20-20-20 rule, blinking on purpose, blue light honestly (no good evidence blue-light glasses prevent strain), dry eyes, screens after dark, when to see a doctor.
- **Copy summary / remove samples / two-tap erase-all** — everything lives in localStorage; nothing leaves the device.
- **4-second cinematic intro** with tap-to-skip (quick version on return visits) and a 3-step onboarding coach.

## The facts it stands on

- **20-20-20 rule:** every 20 minutes, look at something 20 feet (~6 m) away for 20 seconds — standard eye-doctor advice for screen strain.
- **Blinking:** about 15–20 times a minute normally, dropping to about 5–7 on screens — which is why eyes feel dry by evening.
- **Screen distance:** about an arm's length, 50–70 cm, top of the screen at or just below eye level.
- **Blue light:** screens emit it, but the link to eye strain is weak and blue-light glasses have no good evidence for preventing strain.
- **Eye tests:** every 1–2 years even if vision feels fine.
- **Disclaimer:** EyeKit is a self-care companion, not a medical device. The strain check and vision lines only hint at how your eyes feel today.

## Files

- `index.html` — the full app (photos embedded as base64 for offline use)
- `index-publish.html` — the published file (references the two `.webp` photos in the repo root)
- `eyekit-hero.webp`, `eyekit-flatlay.webp` — AI-generated warm-editorial photos
- `qa-test.js` — headless jsdom QA (assertions listed below)
- `favicon.svg`, `.nojekyll`, `LICENSE` (MIT), `404.html`, `robots.txt`, `MANIFEST.txt`
- `pubchunks/p01–p17` — the publish file split for the GitHub web-editor paste route

## QA

Headless jsdom, no external resources. Ground truths hand-verified 4 Dec 2026:

- Timer: 20:00 focus / 0:20 break; completing a break increments breaks-today, ticks checklist item 1, and counts toward the streak.
- Strain bands: 0–3 Feeling fine, 4–7 A bit tired, 8–11 Strained, 12–15 Get checked soon.
- Vision lines: 5 sizes (28/22/18/14/11 px); band text matches the tapped line.
- Today checklist: 8 items, ring 0–100%; setup: 6 checks with score text.
- Diary: 7-day strip renders; saving today's score replaces the same-date entry.
- `node --check` passes on the extracted script; zero uncaught JS errors; no pictographic emoji.
