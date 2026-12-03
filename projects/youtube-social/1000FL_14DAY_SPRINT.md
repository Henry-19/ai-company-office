# 1,000 Followers in 14 Days — Execution Sprint Plan (`13-media-qa-growth`)

## 1. Feasibility & Math Check (Honest Senior Assessment)
- **Target:** >= 1,000 net new followers in 14 days (**~72 followers/day**).
- **Verdict:** **ACHIEVABLE**, provided you enforce **Niche Purity + Numbered Series + 24h Metric Feedback Loop**.
- **Funnel Math:**
  - Standard educational short-form conversion (View -> Follow): `0.8% - 1.5%` (needs `70,000 - 125,000` total views).
  - Numbered Series + Free Resource CTA conversion: `1.5% - 3.0%` (needs only `35,000 - 65,000` total views across 28 videos — or 2-3 breakout videos hitting 15K-30K views each).

## 2. Channel Strategy (Zero Niche Mixing!)
- **Primary Sprint Channel (TikTok + YouTube Shorts + FB Reels):** Combine `D:\Social\Video study` + `D:\Social\Video skill` under ONE unified tech/AI educator identity (e.g., *Đạt Tập Code — Học AI & Công nghệ dễ hiểu*).
- **Keep Separate:** Do NOT post `D:\Social\youtube-mystery-autopilot` on this channel (different audience kills algorithmic targeting).

## 3. Daily Cadence (2 Videos/Day × 14 Days = 28 Videos)
- **Slot 1 (11:30 ICT — Broad Appeal `Video study`):** High-reach explainer comparing familiar tech concepts (*"AI Agent vs AI Web"*, *"API vs Webhook vs MCP"*, *"VPS vs PC vs Serverless"*).
- **Slot 2 (19:30 ICT — Practical Demo `Video skill`):** Fast, tangible AI tool/skill showcase with visible result in the first 3 seconds + comment CTA for GitHub repo / cheat-sheet.

## 4. Mandatory Pre-Publish & 24h Post-Publish Loop
1. **Before Posting (`13-media-qa-growth`):**
   - Run `node D:\AICompany\scripts\video-qa-probe.mjs` -> must pass 1080x1920, 35-55s, clean audio.
   - Check 3-second hook: starts with a bold visual + question/contrast (ZERO "Xin chào mọi người").
   - Check Series tag in top-left safe zone: `"Tập X/14"`.
2. **24 Hours After Posting:**
   - Log real numbers into `D:\AICompany\data\social-analytics.json` (Views, 3s Hold %, Avg Watch Time, Completion %, Shares, Follows).
   - Apply the **3-Lever Fix** immediately to tomorrow's script:
     - `3s Hold < 60%` -> Rewrite opening line & first frame.
     - `Completion < 30%` -> Cut length to <= 45s & speed up visual cuts to every 2s.
     - `Views > 3,000 but Follows < 1%` -> Strengthen Series cliffhanger ("Tập sau mình sẽ hướng dẫn X — Follow để không lỡ").

## 5. Weekly Checkpoints
- **Day 3:** Minimum 150 followers; kill lowest-performing format, double down on top 2 retention formats.
- **Day 7:** Minimum 450 followers; run `social-link-knowledge-extractor` teardown on top 3 competitor outlier videos.
- **Day 14:** >= 1,000 followers + documented winning template in `departments/13-media-qa-growth/LESSONS.md`.
