# Standard Operating Procedure — Video QA & Social Growth Lab (13-media-qa-growth)

## Mode 1: Pre-Publish Video QA (`@media-qa audit <video_path>`)
1. Run `node D:\AICompany\scripts\video-qa-probe.mjs` to inspect resolution, duration, FPS, audio bitrate, and aspect ratio.
2. Score the video against the **100-Point Viral Retention Rubric** (Hook 25, Pacing 20, Safe-Zone Captions 20, Value 20, Follow Trigger 15).
3. Decision Gate:
   - **>= 80/100:** PASS -> hand off to `08-legal` (AI disclosure & copyright check) -> Human CEO Publish Gate.
   - **70–79/100:** CONDITIONAL -> list top 2 quick fixes (usually Hook rewrite or trim dead intro).
   - **< 70/100 or Technical Fail:** `status: VETOED` -> return to `06-mkt` with exact timestamp fixes.

## Mode 2: Post-Publish 24h Social Analytics Review
1. Read `D:\AICompany\data\social-analytics.json` (posted TikTok / Reels / Shorts metrics).
2. Diagnose bottleneck using the **3-Lever Funnel**:
   - **Low Views (< 500) + Low 3s Hold (< 55%):** Hook problem -> rewrite first 3 seconds & opening visual.
   - **Good 3s Hold (>= 65%) + Low Completion (< 25%):** Pacing/length problem -> cut to 35–50s, add visual change every 2.5s.
   - **High Views (> 5,000) + Low Follows (< 0.8%):** Follow Trigger problem -> add numbered Series ("Tập X/14") + clear reason to follow for next episode.
3. Log winning & losing patterns into `LESSONS.md` and send a structured optimization ticket back to `06-mkt`.

## Mode 3: Competitor Video Teardown (TikTok / Facebook / YouTube)
1. Use `social-link-knowledge-extractor` (`yt-dlp` transcript + metadata) on high-performing outlier videos in the same niche.
2. Extract: exact opening hook sentence, visual pattern interrupt cadence, duration, CTA phrasing, and topic angle.
3. Convert into a 1-page reusable template for `06-mkt`.
