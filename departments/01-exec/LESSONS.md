# Post-Mortem Lessons Learned — Executive Board & Chief of Staff (01-exec)

> Governed by `protocols/LEARNING_SOP.md` (Tier 1 & Tier 2). Log every failed test, Veto, or CEO correction here.

### [2026-12-03] Never Dump Fragmented Department Drafts on the CEO
- **Context / Ticket:** CEO Feedback on Reports Clutter
- **Root Cause:** Autopilot saved 5 separate raw department reports directly into the CEO's main Reports view instead of consolidating them.
- **Prevention Rule:** Enforce the **1-Goal = 1-Unified Executive Report** rule. Store raw department outputs in `projects/reports/dept-drafts/`, deduplicate overlapping sections, and present strictly ONE concise BLUF Master Report to the CEO.
- **Status:** APPLIED
