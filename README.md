# AI Company Office — 12-Department Autonomous Virtual Office

A turnkey, **zero-dependency** Virtual Office & Operating System for running a **12-department AI Agent Company** from your local machine—designed for solo founders, builders, and small teams shipping **Web apps, Mobile apps, and YouTube / Social Media channels**.

> **Zero-Friction AI Setup:** Clone this repository, open it in your AI coding agent (Antigravity, Claude Code, Cursor, or Codex), and say:
> **"Read `AI_SETUP_GUIDE.md` and set up my AI Company."**
> Your AI agent will ask **only 5 essential questions** and configure the entire company, departments, legal guardrails, and Virtual Office dashboard for you.

## Highlights
- **12 Modular Departments (3 Tiers):** Executive, Product, Engineering, QA & Security, Design, Marketing & YouTube, Sales & Support, Legal & Compliance, Finance & FinOps, Agent HR & Self-Learning, Data & Analytics, and IT Ops / SRE.
- **Friendly Virtual Office UI (Bilingual `🇻🇳 VI` / `🇬🇧 EN` + Light/Dark Theme):**
  - **Interactive 2D Office Floor & Live Activity Feed:** 60fps HTML5 Canvas office floor with animated department avatars (typing at desks, chilling at the coffee lounge, alerting at the CEO approval desk, and gathering in the Meeting Room) with click-to-chat teleport.
  - **Cross-Department Meeting Room (Roundtable):** Pick up to 4 departments, enter 1 topic, and run a real multi-department discussion followed by an Executive Board 3-bullet action plan.
  - **Direct Messenger-Style Chat:** Click any department to chat directly with its Senior AI Head—complete with rich Markdown rendering, quick prompt chips, 1-click **Save as Task**, and 1-click **Cross-Department Handoff**.
  - **CEO Approval Inbox (HITL Gate):** Approve or request revisions on high-impact external actions (deploys, publishing, spend, Legal/Security Vetoes).
- **Hybrid AI Model Routing (DeepSeek V4 + Gemini 3.5 Flash Lite + Offline Fallback):**
  - Routes Engineering, QA/Security, Legal, Finance, Data, and IT Ops to **`deepseek-flash`** (with 1-click switch to **`deepseek-v4-pro`**).
  - Routes Executive, Product, Design, Marketing/YouTube, Sales, and HR/Learning to **`gemini-3.5-flash-lite`** for ultra-low latency.
  - Automatic cross-provider failover + zero-crash Offline SOP fallback.
- **Built-in Legal Compliance & Senior 4-Tier Self-Learning:** Pre-loaded with Vietnam Law on AI (134/2025/QH15), Vietnam PDPL, EU AI Act (2024/1689), ISO/IEC 42001, and OWASP LLM/Agentic Top 10.
- **Zero External Dependencies:** Pure Node.js (`>= 18`), HTML, CSS, and vanilla JS. No `npm install`, no Docker required to start.

## Quick Start (Manual — 60 Seconds)
1. **Clone the repository:**
   ```bash
   git clone https://github.com/Henry-19/ai-company-office.git
   cd ai-company-office
   ```
2. **Add at least one API key** (optional — works in Offline Mode without keys):
   ```bash
   cp .env.example .env
   # Fill in GEMINI_API_KEY and/or DEEPSEEK_API_KEY inside .env
   ```
3. **Launch the Virtual Office:**
   - **Windows:** Double-click `start-office.bat`
   - **macOS / Linux:** Run `./start-office.sh`
   - **Any OS:** Run `node app/server.mjs --port 4173`
4. Open **http://localhost:4173** and pick **`🇻🇳 VI`** or **`🇬🇧 EN`** in the top-right bar!

## Directory Structure
```text
ai-company-office/
├── AI_SETUP_GUIDE.md       # Turnkey AI Agent onboarding playbook (asks 5 key questions)
├── AGENTS.md               # Universal entrypoint for Antigravity / Cursor / Claude / Codex
├── company.yaml            # Global company settings, budgets, department toggles
├── org-chart.yaml          # Reporting lines, RACI workflows, L4 Veto authorities
├── .env.example            # Safe API key template (real .env is gitignored)
├── start-office.bat        # 1-click Windows launcher
├── start-office.sh         # 1-click macOS/Linux launcher
├── app/
│   ├── server.mjs          # Zero-dependency Node server + Hybrid AI Router
│   └── public/             # Bilingual Light/Dark Virtual Office Web UI
├── departments/            # 12 departments (CHARTER, POLICY, SOP, KNOWLEDGE, LESSONS)
├── protocols/              # Direct Chat Router, Handoff Schema, Learning & Legal Matrix
├── data/                   # Runtime chats & Shared Blackboard tickets
└── projects/               # Output workspace for your Web/App & YouTube/Social deliverables
```

## License
MIT License — see [LICENSE](LICENSE).
