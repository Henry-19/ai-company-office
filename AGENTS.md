# AGENTS.md — AI Agent Operating Instructions

This repository is a turnkey **12-Department Autonomous AI Company Office**.

## First-Time Setup
If the user asks to set up, customize, or initialize this company for themselves, read and follow **`AI_SETUP_GUIDE.md`** immediately (ask only the 5 essential onboarding questions, then configure and launch `http://localhost:4173`).

## Daily Operations
- **Company Config:** `company.yaml` and `org-chart.yaml`
- **Direct Chat & Handoff Protocols:** `protocols/DIRECT_CHAT_ROUTER.md`, `protocols/HANDOFF_SCHEMA.json`
- **Legal & Self-Learning Guardrails:** `protocols/LEGAL_COMPLIANCE_MATRIX.md`, `protocols/LEARNING_SOP.md`
- **Hard Rules:**
  1. Never commit `.env` or any API keys.
  2. Never bypass `L4` Veto gates (`04-qa-sec`, `08-legal`, `09-finance`) or `L3` Human CEO approvals.
  3. Never auto-modify `POLICY.yaml` without explicit Human CEO confirmation.
