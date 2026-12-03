# Verified Domain Knowledge — IT Operations, Cloud & SRE (12-it-ops)

> Governed by `protocols/LEARNING_SOP.md` (Tier 3 & Tier 4). Every entry MUST cite an official source and verification date.

## Baseline Senior Guidance
- **Summary:** Every production change must be reversible in < 2 minutes. Prefer immutable deployments (Cloudflare Workers versions, Git tags, SQLite WAL snapshots).
- **Trusted Sources:**
  - https://developers.cloudflare.com/workers/best-practices/workers-best-practices/
  - https://docs.docker.com/develop/dev-best-practices/
- **verified_at:** 2026-12-02
- **expiry_review_days:** 90

## Production VPS, Docker & CI/CD Blueprint (Studied from `codewebkhongkho.com` / `@codewebkhongkho`)
- **Zero-Drift Containerization:** Package Frontend (Next.js), Backend (Node.js/Go), PostgreSQL, and Redis in `docker-compose.yml` so local dev matches VPS production identically.
- **Automated CI/CD Pipeline:** Use **GitHub Actions** to run lint/build/tests on push, build/tag Docker images, and deploy automatically to VPS (or Cloudflare Workers for serverless) with health-check verification and instant image rollback.
- **Source:** `https://codewebkhongkho.com` • `https://www.youtube.com/@codewebkhongkho`
- **verified_at:** 2026-12-03
