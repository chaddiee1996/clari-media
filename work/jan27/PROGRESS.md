# Clari social content, 28 Dec 2026 to 24 Jan 2027: production log

READ THIS FIRST after any chat compression or container reset. It is the single source of truth for
what has been built, pushed and scheduled. Update it after every step and push.

## Where everything is
- Plan (scripts, hooks, design rules, calendar, fact bank): Claude Doc
  https://claude.ai/artifact/VRiueoo7xEpaXw9vckp5ep (doc id e6338f3e-e001-4282-8c1b-d860426f3e49, body node e9bd488d-def5).
  Sections: Reel and TikTok scripts (V1..V28), Carousels and stories (P1..P28, stories), Design system (safe box, quality gate).
- Repo: github.com/chaddiee1996/clari-media (ONLY this repo may be touched). Work folder: work/jan27/. Finals: media/jan27/.
  Public URL base for Metricool: https://raw.githubusercontent.com/chaddiee1996/clari-media/main/media/jan27/
- Commit identity: git -c user.name="Clari" -c user.email="noreply@anthropic.com"

## Fixed settings
- Metricool brand: Clari = 7880680 (Instagram clariapp.co, TikTok clariapp), timezone Europe/London. NEVER 7874293 (swwwiftly).
- Times (UK): TikTok video 18:30 daily. TikTok photo post 12:15 (28 Dec to 10 Jan) and 23:30 (11 to 24 Jan).
  IG reel (same video) 18:30 daily. IG carousel Tue/Thu/Sat 12:15 (1080x1440 set). IG story Wed/Sun 20:00.
- Payload shapes: see work/30days/calls.json. Reels: instagramData {type REEL, showReelOnFeed true, isAiGenerated true only if voiced};
  TikTok video: tiktokData {privacyOption PUBLIC_TO_EVERYONE, isAigc true only if voiced, autoAddMusic false, title required};
  TikTok photo: tiktokData {privacyOption, title, autoAddMusic true, photoCoverIndex 0}; IG carousel: instagramData {type POST}; stories: {type STORY}, no text.
- ElevenLabs: narrator voice "Annabel - Soft British female" voice_id tiLGT9eftokjCKvXtgmt, model eleven_v4, 1 take per script.
  Flow for this batch: u20x5n6AF8pqcP8JKHfN. Budget caps: voice 15k, music 40k, sfx 10k credits. Always estimate first.
  Credits at start of batch: about 117,150 left (resets ~3 Jan 2027). Spent so far: see ledger below.
- Rules: no long dashes anywhere, no medicinal claims, never label the viewer, facts only from the plan's fact bank with source + country,
  "GP Summary"/"summary for your doctor" never "report", women-only content, no generated people, real app screens only.

## Demo app (for real screen recordings)
1. unzip Clari-Tracker zip to /home/claude/app2; in that LOCAL copy only: add "web" to app.json platforms; in
   context/SubscriptionContext.tsx make isPro start true when localStorage demoPro=1 (web only).
2. npm ci; CI=1 npx expo export --platform web --output-dir /home/claude/app2/webdist; npx -y serve -s webdist -l 8090
3. tools/seed.js = demo user Joanne, 46, peri, 6 weeks of logs, today empty. tools/rec_log2.js = frame-exact recording with
   Playwright fake clock (30 fps), example: Fatigue to Severe, open note, type.
   Hide browser focus ring with addStyleTag. Routes: /, /log, /calendar, /report, /insights, /settings.

## Engine
- engine/v02-showcase.html + engine/render-v02.js: HTML with window.seek(t), Playwright screenshots each frame, ffmpeg mux.
- Audio: voice atempo 1.06 then loudnorm I=-16; music loudnorm I=-29 under voice; mix limiter 0.89; final about -16 LUFS.
- Encode: libx264 -preset veryfast -crf 17 yuv420p, AAC 192k, faststart.

## ElevenLabs ledger (credits)
| Item | Credits |
| --- | --- |
| V2 voice, 2 takes | 234 |
| Music bed C | 450 |
| SFX: tap, ticks, whoosh (x2 each), chime, typing | 64 |

## Status (update every row as it changes)
Legend: built = file in media/jan27, pushed = on GitHub, TT/IG = Metricool post id once scheduled.

| ID | Date | What | Format | Built | Pushed | TikTok | Instagram |
| --- | --- | --- | --- | --- | --- | --- | --- |
| V2 | Tue 29 Dec | The most common symptom (showcase) | C | yes | | | |
