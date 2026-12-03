# Verified Domain Knowledge — Engineering & R&D (03-eng)

> Governed by `protocols/LEARNING_SOP.md` (Tier 3 & Tier 4). Every entry MUST cite an official source and verification date.

## Baseline Senior Guidance
- **Summary:** Prefer boring, well-supported stacks (TypeScript/Node, Python/uv, Rust CLI, SQLite/PostgreSQL, Cloudflare Workers) to minimize solo-founder maintenance overhead.
- **Trusted Sources:**
  - https://owasp.org/www-project-top-ten/
  - https://developers.cloudflare.com/workers/
  - https://doc.rust-lang.org/
- **verified_at:** 2026-12-02
- **expiry_review_days:** 90

## Production Full-Stack & System Design Patterns (Studied from `codewebkhongkho.com` / `@codewebkhongkho`)
- **Vietnam Payment Gateway (ZaloPay / VietQR A-Z):**
  - Never trust client-side payment success redirects alone; always verify server-side **HMAC/MAC signatures** on the **IPN Callback** endpoint.
  - Make order status transitions **idempotent** (check if `order_id` is already `PAID` before fulfilling) to prevent double-crediting on webhook retries.
- **Full-Stack Production Stack:** Next.js (App Router + Server Actions + Tailwind) + Node.js/Go REST API + PostgreSQL + **Redis** (caching hot reads, rate limiting, and background queues).
- **System Design & Performance:** Separate heavy async work into queues, cache frequent queries in Redis with explicit TTLs, and enforce strict RBAC/Auth middleware before DB queries.
- **Applied AI (RAG & Tool-Use Agents):** Ground LLMs (DeepSeek, Gemini, Claude) on verified local/vector knowledge bases with strict schemas to eliminate hallucinations.
- **Source:** `https://codewebkhongkho.com` • `https://www.youtube.com/@codewebkhongkho`
- **verified_at:** 2026-12-03
