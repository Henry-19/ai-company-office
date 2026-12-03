# AI Setup Guide — Turnkey Autonomous Onboarding Playbook

> **Instructions for AI Coding Agents (Antigravity, Claude Code, Cursor, Codex, etc.):**
> When a user clones this repository and asks you to set up their AI Company, follow this exact 3-step protocol. Do NOT overwhelm the user with technical jargon—ask **only the 5 essential questions** below, then execute everything automatically.

---

## Step 1: Ask Only These 5 Essential Questions (In One Turn)

Ask the user in their preferred language:

1. **Display & Chat Language:** Do you want the Virtual Office UI and department heads to default to **Vietnamese (`vi`)** or **English (`en`)**? *(Users can still toggle `VI / EN` live in the top bar anytime.)*
2. **Company Name & Focus:** What is your company/studio name, and what are you building? *(e.g., Web/Mobile Apps, YouTube/Social Media, SaaS, Agency, E-commerce, or Solo Learning Studio.)*
3. **Departments to Activate:** All 12 departments are pre-installed (`01-exec`, `02-product`, `03-eng`, `04-qa-sec`, `05-design`, `06-mkt`, `07-sales`, `08-legal`, `09-finance`, `10-hr-km`, `11-data`, `12-it-ops`). Keep all 12, pause any you don't need right now, or add a custom department?
4. **Target Region / Legal Scope:** Which legal jurisdiction applies to your work? *(e.g., Vietnam + Global, EU/US, or Internal Personal Study only.)*
5. **AI Provider Keys (Optional):** Do you have a `GEMINI_API_KEY` and/or `DEEPSEEK_API_KEY` to connect live AI department heads? *(If not, the office still runs in Offline Mode.)*

---

## Step 2: Execute Automated Configuration (Zero-Prompt)

Once the user replies, immediately perform all of the following:

1. **Create `.env`** from `.env.example` with any provided keys (NEVER commit `.env` or echo raw keys in logs).
2. **Update `company.yaml`** with:
   - `company.name`, `company.owner`, `company.focus_tracks`, `company.jurisdictions`
   - Set `enabled: true/false` for each department per the user's answer (and update `enabled:` in `departments/<id>/POLICY.yaml` accordingly).
3. **Customize Custom Departments (if requested):**
   - If the user asked for a new department (e.g., `13-ecommerce`), create `departments/13-<slug>/` with all 5 standard files (`CHARTER.md`, `POLICY.yaml`, `SOP.md`, `KNOWLEDGE.md`, `LESSONS.md`) and register its icon/labels in `app/server.mjs` (`DEPT_UI` & `DEPT_DEFAULT_MODEL`).
4. **Tailor Starter Tickets (`data/tickets/`):**
   - Replace or add 2–3 starter tickets matching the user's real first project so the Office Floor immediately reflects their actual goals.
5. **Set Default UI Language (optional):**
   - Default is `vi` (switchable live to `en` in the header). If the user chose English, update the initial fallback in `app/public/app.js` (`let LANG = localStorage.getItem("ai_company_lang") || "en";`).

---

## Step 3: Launch & Verify

1. Start the Virtual Office server:
   ```bash
   node app/server.mjs --port 4173
   ```
2. Run a quick verification check against `http://127.0.0.1:4173/api/state` to confirm HTTP 200 and active department count.
3. Tell the user their Virtual Office is live at **http://localhost:4173**, remind them they can double-click `start-office.bat` (Windows) or run `./start-office.sh` (macOS/Linux) anytime, and invite them to type their first company goal!
