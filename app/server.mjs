#!/usr/bin/env node
/**
 * D:\AICompany — Friendly Virtual Office Backend
 * Zero external npm dependencies. Supports live Gemini API chat per department
 * with automatic offline SOP fallback, company-wide goal decomposition,
 * Shared Blackboard tickets, HITL approvals, and Senior Self-Learning.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(__dirname, "public");
const DEPTS_DIR = path.join(ROOT, "departments");
const TICKETS_DIR = path.join(ROOT, "data", "tickets");
const CHATS_DIR = path.join(ROOT, "data", "chats");
const MEETINGS_DIR = path.join(ROOT, "data", "meetings");
const REPORTS_DIR = path.join(ROOT, "projects", "reports");
const DRAFTS_DIR = path.join(REPORTS_DIR, "dept-drafts");
const LINKED_CONVERS_FILE = path.join(ROOT, "data", "linked-conversations.json");
const AUDIT_LOG = path.join(ROOT, "data", "audit.jsonl");

fs.mkdirSync(TICKETS_DIR, { recursive: true });
fs.mkdirSync(CHATS_DIR, { recursive: true });
fs.mkdirSync(MEETINGS_DIR, { recursive: true });
fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.mkdirSync(DRAFTS_DIR, { recursive: true });

// Load API keys from D:\AICompany\.env
function loadEnvVar(name) {
  if (process.env[name]) return process.env[name].trim();
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return "";
  const raw = fs.readFileSync(envPath, "utf8");
  const m = raw.match(new RegExp(`^\\s*${name}\\s*=\\s*["']?([^"'\\r\\n]+)["']?`, "m"));
  return m ? m[1].trim() : "";
}

const GEMINI_API_KEY = loadEnvVar("GEMINI_API_KEY");
const DEEPSEEK_API_KEY = loadEnvVar("DEEPSEEK_API_KEY");
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const DEEPSEEK_FLASH_MODEL = process.env.DEEPSEEK_FLASH_MODEL || "deepseek-flash";
const DEEPSEEK_PRO_MODEL = process.env.DEEPSEEK_PRO_MODEL || "deepseek-v4-pro";

// Smart per-department model routing (Hybrid DeepSeek V4 + Gemini 3.5 Flash Lite)
const DEPT_DEFAULT_MODEL = {
  "01-exec": "gemini-3.5-flash-lite",
  "02-product": "gemini-3.5-flash-lite",
  "03-eng": DEEPSEEK_FLASH_MODEL,
  "04-qa-sec": DEEPSEEK_FLASH_MODEL,
  "05-design": "gemini-3.5-flash-lite",
  "06-mkt": "gemini-3.5-flash-lite",
  "07-sales": "gemini-3.5-flash-lite",
  "08-legal": DEEPSEEK_FLASH_MODEL,
  "09-finance": DEEPSEEK_FLASH_MODEL,
  "10-hr-km": "gemini-3.5-flash-lite",
  "11-data": DEEPSEEK_FLASH_MODEL,
  "12-it-ops": DEEPSEEK_FLASH_MODEL,
  "13-media-qa-growth": DEEPSEEK_FLASH_MODEL
};

const portIdx = process.argv.indexOf("--port");
const PORT = portIdx !== -1 ? Number(process.argv[portIdx + 1]) : Number(process.env.PORT || 4173);

const DEPT_UI = {
  "01-exec": {
    icon: "🧭",
    viName: "Ban Giám đốc",
    enShortName: "Executive Board",
    shortRole: "Điều phối chung & Chia việc",
    enShortRole: "Coordination & Goal Splitting",
    quickPrompts: [
      "Hôm nay công ty đang có những việc nào cần tôi ưu tiên nhất?",
      "Lập kế hoạch 7 ngày để ra mắt MVP Web App + 3 video YouTube kéo traffic.",
      "Tóm tắt tiến độ các phòng ban trong 5 gạch đầu dòng."
    ],
    enQuickPrompts: [
      "What are the top priorities across the company today?",
      "Create a 7-day plan to launch an MVP Web App + 3 YouTube videos.",
      "Summarize all department progress in 5 bullet points."
    ]
  },
  "02-product": {
    icon: "📋",
    viName: "Phòng Sản phẩm",
    enShortName: "Product & BA",
    shortRole: "Ý tưởng, PRD & Tính năng MVP",
    enShortRole: "Ideas, PRD & MVP Scope",
    quickPrompts: [
      "Giúp tôi chốt phạm vi MVP gọn nhất cho ý tưởng app mới.",
      "Tính năng nào nên cắt bỏ để làm một mình kịp trong 2 tuần?",
      "Viết User Story và tiêu chí nghiệm thu cho tính năng đăng nhập."
    ],
    enQuickPrompts: [
      "Help me lock the leanest MVP scope for a new app idea.",
      "Which features should I cut to ship solo within 2 weeks?",
      "Write User Stories and Gherkin acceptance criteria for login."
    ]
  },
  "03-eng": {
    icon: "💻",
    viName: "Phòng Kỹ thuật",
    enShortName: "Engineering & R&D",
    shortRole: "Code Web, App & Kiến trúc",
    enShortRole: "Web, Mobile App & Architecture",
    quickPrompts: [
      "Đề xuất tech stack miễn phí/giá rẻ nhất để dựng web + app một mình.",
      "Thiết kế cấu trúc database cho hệ thống quản lý người dùng.",
      "Giải thích cách tối ưu tốc độ tải trang và bảo mật API."
    ],
    enQuickPrompts: [
      "Recommend the best low-cost tech stack for a solo web + mobile app.",
      "Design a normalized database schema for user accounts and billing.",
      "How do I optimize page speed and secure my REST API?"
    ]
  },
  "04-qa-sec": {
    icon: "🛡️",
    viName: "QA & Bảo mật",
    enShortName: "QA & Security",
    shortRole: "Kiểm thử & Chống lỗi/lộ dữ liệu",
    enShortRole: "Testing & AppSec Guardrails",
    quickPrompts: [
      "Lập checklist kiểm thử trước khi đưa web/app lên mạng.",
      "Kiểm tra các rủi ro bảo mật phổ biến nhất khi dùng AI API.",
      "Cách phát hiện sớm lộ API key hoặc lỗi giao diện."
    ],
    enQuickPrompts: [
      "Create a pre-launch QA checklist for my web/mobile app.",
      "Audit common OWASP security risks when integrating AI APIs.",
      "How can I catch leaked secrets and console errors automatically?"
    ]
  },
  "05-design": {
    icon: "🎨",
    viName: "Phòng Thiết kế",
    enShortName: "UI/UX & Brand",
    shortRole: "Giao diện UI/UX & Thumbnail",
    enShortRole: "UI/UX Systems & Thumbnails",
    quickPrompts: [
      "Gợi ý bảng màu và bố cục giao diện dễ dùng cho người không rành công nghệ.",
      "Đề xuất 3 ý tưởng Thumbnail YouTube tỷ lệ click cao.",
      "Thiết kế 5 trạng thái màn hình (trống, đang tải, lỗi, đầy đủ) cho trang chủ."
    ],
    enQuickPrompts: [
      "Suggest a clean color palette and layout for non-technical users.",
      "Propose 3 high-CTR YouTube thumbnail concepts.",
      "Specify all 5 UI states (empty, loading, error, partial, ideal) for home."
    ]
  },
  "06-mkt": {
    icon: "🎬",
    viName: "Marketing & YouTube",
    enShortName: "Marketing & Media",
    shortRole: "Kịch bản, Video, Shorts & SEO",
    enShortRole: "Scripts, YouTube, Shorts & SEO",
    quickPrompts: [
      "Gợi ý 5 chủ đề video YouTube/Shorts đang dễ viral cho người tự học công nghệ.",
      "Viết kịch bản YouTube Shorts 60 giây có hook 3 giây đầu cực cuốn.",
      "Lên lịch đăng bài 30 ngày kết hợp YouTube dài + Shorts + TikTok."
    ],
    enQuickPrompts: [
      "Suggest 5 viral YouTube/Shorts topics for indie builders.",
      "Write a 60-second YouTube Shorts script with a strong 3-second hook.",
      "Build a 30-day calendar combining Long-form + Shorts + TikTok."
    ]
  },
  "07-sales": {
    icon: "🤝",
    viName: "Kinh doanh & CSKH",
    enShortName: "Sales & Support",
    shortRole: "Kiếm tiền, Gói bán & Hỗ trợ",
    enShortRole: "Monetization, Offers & FAQ",
    quickPrompts: [
      "Thiết kế phễu kiếm tiền kết hợp YouTube + sản phẩm số / SaaS nhỏ.",
      "Gợi ý mức giá hợp lý cho gói Pro dành cho người dùng Việt Nam.",
      "Soạn bộ câu trả lời FAQ thân thiện cho khách hàng mới."
    ],
    enQuickPrompts: [
      "Design a monetization funnel pairing YouTube with a micro-SaaS.",
      "Suggest smart pricing tiers for indie software users.",
      "Draft a friendly onboarding FAQ for new customers."
    ]
  },
  "08-legal": {
    icon: "⚖️",
    viName: "Phòng Pháp chế",
    enShortName: "Legal & Compliance",
    shortRole: "Luật AI VN, PDPL, Bản quyền",
    enShortRole: "AI Law, Privacy & Copyright",
    quickPrompts: [
      "Làm video dùng giọng AI đăng YouTube cần gắn nhãn gì theo Luật AI VN 134/2025?",
      "Web app thu thập email người dùng Việt Nam cần tuân thủ gì theo luật PDPL?",
      "Kiểm tra rủi ro bản quyền nhạc, hình ảnh và thư viện mã nguồn mở."
    ],
    enQuickPrompts: [
      "What disclosures are required for AI voiceovers on YouTube & under AI laws?",
      "What privacy controls are required when collecting user emails (GDPR/PDPL)?",
      "Check copyright risks for stock music, visuals, and open-source licenses."
    ]
  },
  "09-finance": {
    icon: "💰",
    viName: "Tài chính & Chi phí",
    enShortName: "Finance & FinOps",
    shortRole: "Ngân sách AI, Cloud & Lợi nhuận",
    enShortRole: "AI Budgets, Cloud & ROI",
    quickPrompts: [
      "Dự toán chi phí tối thiểu mỗi tháng để vận hành web app + kênh YouTube.",
      "Cách tiết kiệm 70% chi phí token AI khi dùng nhiều phòng ban.",
      "Tạo mẫu theo dõi thu chi đơn giản cho solo founder."
    ],
    enQuickPrompts: [
      "Estimate the leanest monthly budget to run a web app + YouTube channel.",
      "How do I cut AI token costs by 70% using model routing?",
      "Create a simple monthly P&L tracker for a solo founder."
    ]
  },
  "10-hr-km": {
    icon: "🧠",
    viName: "Nhân sự AI & Tự học",
    enShortName: "Agent HR & Learning",
    shortRole: "Nâng cấp SOP & Rút kinh nghiệm",
    enShortRole: "SOP Evolution & Post-Mortems",
    quickPrompts: [
      "Tổng hợp các bài học kinh nghiệm gần đây của công ty.",
      "Đề xuất cách cải tiến quy trình để tôi tiết kiệm thời gian mỗi ngày.",
      "Khi nào tôi nên thêm hoặc tạm tắt bớt một phòng ban?"
    ],
    enQuickPrompts: [
      "Summarize recent post-mortem lessons across departments.",
      "Suggest workflow improvements to save 1 hour every day.",
      "When should I enable or pause a department?"
    ]
  },
  "11-data": {
    icon: "📊",
    viName: "Dữ liệu & Phân tích",
    enShortName: "Data & Analytics",
    shortRole: "Chỉ số App, Kênh & Tối ưu",
    enShortRole: "KPIs, Retention & A/B Tests",
    quickPrompts: [
      "3 chỉ số quan trọng nhất cần xem mỗi tuần cho cả App và YouTube là gì?",
      "Phân tích nguyên nhân người xem rời bỏ video ở 30 giây đầu.",
      "Cách thiết kế thử nghiệm A/B cho tiêu đề và thumbnail."
    ],
    enQuickPrompts: [
      "What are the 3 North Star weekly metrics for Apps and YouTube?",
      "Diagnose why viewers drop off in the first 30 seconds.",
      "How to run clean A/B tests on titles and thumbnails?"
    ]
  },
  "12-it-ops": {
    icon: "⚙️",
    viName: "Hạ tầng & Vận hành",
    enShortName: "IT Ops & SRE",
    shortRole: "Deploy, botChatTele & Backup",
    enShortRole: "Deploy, botChatTele & Uptime",
    quickPrompts: [
      "Hướng dẫn deploy web miễn phí, ổn định lên Cloudflare hoặc Vercel.",
      "Kiểm tra trạng thái botChatTele (Cloudflare Worker & D:\\BotChat).",
      "Checklist an toàn trước khi bấm nút phát hành bản mới."
    ],
    enQuickPrompts: [
      "How do I deploy a web app cleanly on Cloudflare free tier?",
      "Check botChatTele (Cloudflare Worker & D:\\BotChat) architecture.",
      "Give me a zero-downtime pre-release deployment checklist."
    ]
  },
  "13-media-qa-growth": {
    icon: "🎯",
    viName: "Kiểm thử Video & Tăng trưởng MXH",
    enShortName: "Video QA & Growth",
    shortRole: "Test Video, Phân tích MXH & 1000fl/14d",
    enShortRole: "Video QA, Social Analytics & 1K/14d",
    quickPrompts: [
      "Đọc báo cáo kiểm thử các video hiện có trong D:\\Social và chỉ ra lỗi cần sửa ngay.",
      "Phân tích lộ trình 1,000 followers trong 14 ngày cho kênh Đạt Tập Code (Video study + skill).",
      "Mổ xẻ lý do 1 video ít view hoặc ít follow theo phễu 3 giây -> xem hết -> bấm follow."
    ],
    enQuickPrompts: [
      "Review the ffprobe QA report for D:\\Social videos and flag fixes.",
      "Break down the 1,000 followers in 14 days sprint plan.",
      "Diagnose why a posted video got low views or low follow conversion."
    ]
  }
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function appendAudit(entry) {
  fs.appendFileSync(AUDIT_LOG, JSON.stringify({ timestamp: new Date().toISOString(), ...entry }) + "\n", "utf8");
}

function requiresHumanCeoApproval(ticket) {
  const text = `${ticket.title || ""} ${ticket.description || ""}`.toLowerCase();
  const highRiskKeywords = /(deploy|production|publish|đăng bài|đăng video|chi tiền|budget|hợp đồng|pháp lý|privacy|pdpl|134\/2025|auto-dm|gửi hàng loạt|veto)/i;
  if (ticket.priority === "P0") return true;
  if (ticket.autonomy_required === "L3" || ticket.autonomy_required === "L4") return true;
  if (ticket.status === "VETOED") return true;
  if (highRiskKeywords.test(text)) return true;
  return false;
}

function readReportsFromDir(dir, scope, relPrefix) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const full = path.join(dir, f);
      const stat = fs.statSync(full);
      const content = fs.readFileSync(full, "utf8");
      const titleMatch = content.match(/^#\s+(.+)$/m);
      const authorMatch = content.match(/\*\*(?:Department|Phòng báo cáo):\*\*\s*(.+)$/m);
      const ticketMatch = content.match(/\*\*(?:Ticket|Mã việc):\*\*\s*(.+)$/m);
      return {
        filename: f,
        scope,
        relPath: `${relPrefix}/${f}`,
        title: titleMatch ? titleMatch[1].trim() : f,
        author: authorMatch ? authorMatch[1].trim() : "🧭 Ban Giám đốc (01-exec)",
        ticketId: ticketMatch ? ticketMatch[1].trim() : (scope === "executive" ? "EXEC" : ""),
        updated_at: stat.mtime.toISOString(),
        content
      };
    });
}

function getReports(limit = 40) {
  const execs = readReportsFromDir(REPORTS_DIR, "executive", "projects/reports");
  const drafts = readReportsFromDir(DRAFTS_DIR, "draft", "projects/reports/dept-drafts");
  return [...execs, ...drafts]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, limit);
}

function getGlobalConstitution() {
  const p = path.join(ROOT, "GEMINI.md");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
}

function getDeptSkillsAndPlugins(deptId) {
  const p = path.join(ROOT, "protocols", "SKILLS_AND_PLUGINS_MATRIX.md");
  if (!fs.existsSync(p)) return "";
  const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);
  const row = lines.find((l) => l.includes(`\`${deptId}\``));
  return row ? `\n\n[ASSIGNED SKILLS & PLUGINS FOR ${deptId}]\n${row}` : "";
}

function getLinkedConversations() {
  if (!fs.existsSync(LINKED_CONVERS_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(LINKED_CONVERS_FILE, "utf8")); }
  catch { return []; }
}

function formatLinkedForDept(deptId) {
  const mine = getLinkedConversations().filter(
    (c) => c.owner_dept === deptId || (c.support_depts || []).includes(deptId)
  );
  if (!mine.length) return "";
  return "\n\n[MIGRATED ANTIGRAVITY WORKFLOWS & CONTEXT CAPSULES]\n" +
    mine.map((c) => `- **${c.title}** (Owner: ${c.owner_dept}, Paths: ${(c.workspace_paths || []).join(", ")}): ${c.summary} | Key rules: ${(c.key_rules || []).join(" ; ")}`).join("\n");
}

function getRecentMeetings(limit = 8) {
  if (!fs.existsSync(MEETINGS_DIR)) return [];
  return fs
    .readdirSync(MEETINGS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(MEETINGS_DIR, f), "utf8")); }
      catch { return null; }
    })
    .filter(Boolean)
    .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""))
    .slice(0, limit);
}

function buildInteractions(tickets, meetings) {
  const flows = [];
  for (const tk of tickets) {
    flows.push({
      id: tk.ticket_id,
      type: tk.status === "VETOED" ? "veto" : tk.status === "NEEDS_HUMAN_APPROVAL" ? "approval" : "handoff",
      from_dept: tk.from_dept || "ceo",
      to_dept: tk.to_dept,
      title: tk.title,
      status: tk.status,
      priority: tk.priority || "P1",
      active: tk.status !== "DONE",
      timestamp: tk.updated_at || tk.created_at
    });
  }
  for (const mt of meetings.slice(0, 5)) {
    flows.push({
      id: mt.meeting_id,
      type: "meeting",
      from_dept: "01-exec",
      to_dept: (mt.participants || []).join(", "),
      participants: mt.participants || [],
      title: mt.topic,
      status: "DONE",
      priority: "P1",
      active: false,
      timestamp: mt.created_at
    });
  }
  return flows.sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));
}

function getRecentAudit(limit = 20) {
  if (!fs.existsSync(AUDIT_LOG)) return [];
  const lines = fs.readFileSync(AUDIT_LOG, "utf8").trim().split(/\r?\n/).filter(Boolean);
  return lines.slice(-limit).reverse().map((l) => {
    try { return JSON.parse(l); } catch { return { action: "event", raw: l }; }
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 1_000_000) { reject(new Error("Payload too large")); req.destroy(); }
    });
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch { reject(new Error("Invalid JSON")); }
    });
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

function parsePolicy(raw, fallbackId) {
  const get = (k) => {
    const m = raw.match(new RegExp(`^${k}:\\s*"?([^"\\r\\n]+)"?`, "m"));
    return m ? m[1].trim() : "";
  };
  return {
    id: get("department_id") || fallbackId,
    enName: get("name") || fallbackId,
    tier: get("tier") || "core",
    enabled: get("enabled") !== "false",
    autonomy_level: get("autonomy_level") || "L1",
    has_veto_authority: get("has_veto_authority") === "true",
    model_tier: get("model_tier") || "tier_2_balanced",
    daily_budget_cap_usd: Number(get("daily_budget_cap_usd") || 1)
  };
}

function getTickets() {
  if (!fs.existsSync(TICKETS_DIR)) return [];
  return fs
    .readdirSync(TICKETS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(TICKETS_DIR, f), "utf8")))
    .sort((a, b) => (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at));
}

function getChatHistory(deptId) {
  const file = path.join(CHATS_DIR, `${path.basename(deptId)}.json`);
  if (!fs.existsSync(file)) return [];
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return []; }
}

function saveChatHistory(deptId, messages) {
  const file = path.join(CHATS_DIR, `${path.basename(deptId)}.json`);
  fs.writeFileSync(file, JSON.stringify(messages.slice(-40), null, 2), "utf8");
}

function getDepartments() {
  if (!fs.existsSync(DEPTS_DIR)) return [];
  const tickets = getTickets();
  return fs
    .readdirSync(DEPTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = path.join(DEPTS_DIR, d.name);
      const readDoc = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), "utf8") : "");
      const policyRaw = readDoc("POLICY.yaml");
      const meta = parsePolicy(policyRaw, d.name);
      const ui = DEPT_UI[d.name] || { icon: "🏢", viName: meta.enName, shortRole: "", tierVi: "Khác", quickPrompts: [] };
      const deptTickets = tickets.filter((t) => t.to_dept === d.name);
      const openCount = deptTickets.filter((t) => ["OPEN", "IN_PROGRESS", "BLOCKED"].includes(t.status)).length;
      const hitlCount = deptTickets.filter((t) => ["NEEDS_HUMAN_APPROVAL", "VETOED"].includes(t.status)).length;
      const currentTask = deptTickets.find((t) => t.status !== "DONE")?.title || null;

      return {
        ...meta,
        ...ui,
        defaultModel: DEPT_DEFAULT_MODEL[d.name] || GEMINI_MODEL,
        openCount,
        hitlCount,
        currentTask,
        chatCount: getChatHistory(d.name).length,
        docs: {
          charter: readDoc("CHARTER.md"),
          sop: readDoc("SOP.md"),
          policy: policyRaw,
          knowledge: readDoc("KNOWLEDGE.md"),
          lessons: readDoc("LESSONS.md")
        }
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

function nextTicketId() {
  const year = new Date().getFullYear();
  const nums = getTickets()
    .map((t) => Number((t.ticket_id || "").split("-")[2] || 0))
    .filter((n) => !Number.isNaN(n));
  return `TKT-${year}-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(4, "0")}`;
}

function createTicketRecord({ title, description = "", from_dept = "ceo", to_dept = "01-exec", priority = "P1", status = "OPEN" }) {
  const id = nextTicketId();
  const now = new Date().toISOString();
  const ticket = {
    ticket_id: id,
    title: String(title).slice(0, 140),
    description: String(description),
    from_dept,
    to_dept,
    priority,
    status,
    autonomy_required: "L1",
    context_refs: [],
    acceptance_criteria: ["Hoàn thành đúng quy trình SOP của phòng ban"],
    compliance_gates: ["08-legal"],
    budget_cap_usd: 1.0,
    handoff_hops: 0,
    veto_reason: null,
    deliverables: [],
    comments: [],
    created_at: now,
    updated_at: now
  };
  fs.writeFileSync(path.join(TICKETS_DIR, `${id}.json`), JSON.stringify(ticket, null, 2), "utf8");
  appendAudit({ action: "ticket_create", ticket_id: id, to: to_dept, title });
  return ticket;
}

async function callGemini(systemPrompt, contents) {
  if (!GEMINI_API_KEY) return null;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 4096
      }
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
}

async function callDeepSeek(modelName, systemPrompt, historyMsgs) {
  if (!DEEPSEEK_API_KEY) return null;
  const candidates = modelName === DEEPSEEK_PRO_MODEL
    ? [DEEPSEEK_PRO_MODEL, "deepseek-reasoner", DEEPSEEK_FLASH_MODEL, "deepseek-chat"]
    : [DEEPSEEK_FLASH_MODEL, "deepseek-chat"];

  let lastErr = null;
  for (const m of candidates) {
    const isReasoningModel = m.includes("pro") || m.includes("reasoner");
    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: m,
        messages: [
          { role: "system", content: systemPrompt },
          ...historyMsgs.map((x) => ({ role: x.role === "user" ? "user" : "assistant", content: x.text }))
        ],
        temperature: 0.4,
        max_tokens: isReasoningModel ? 8192 : 4096
      })
    });
    if (res.ok) {
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content || "";
      if (text) return { text, modelUsed: m };
    } else {
      const errText = await res.text();
      lastErr = new Error(`DeepSeek (${m}) ${res.status}: ${errText.slice(0, 180)}`);
      if (res.status !== 404 && res.status !== 400) break;
    }
  }
  if (lastErr) throw lastErr;
  return null;
}

async function generateHybridReply({ deptId, requestedModel, systemPrompt, historySlice }) {
  const chosen = requestedModel && requestedModel !== "auto"
    ? requestedModel
    : (DEPT_DEFAULT_MODEL[deptId] || GEMINI_MODEL);

  const geminiContents = historySlice.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text }]
  }));

  const preferDeepSeek = chosen.startsWith("deepseek");

  if (preferDeepSeek && DEEPSEEK_API_KEY) {
    try {
      const out = await callDeepSeek(chosen, systemPrompt, historySlice);
      if (out?.text) return { text: out.text, mode: "live_ai", modelUsed: out.modelUsed };
    } catch (dsErr) {
      if (GEMINI_API_KEY) {
        const gText = await callGemini(systemPrompt, geminiContents);
        if (gText) return { text: gText, mode: "live_ai_failover", modelUsed: GEMINI_MODEL };
      }
      throw dsErr;
    }
  }

  if (GEMINI_API_KEY) {
    try {
      const gText = await callGemini(systemPrompt, geminiContents);
      if (gText) return { text: gText, mode: "live_ai", modelUsed: GEMINI_MODEL };
    } catch (gErr) {
      if (DEEPSEEK_API_KEY) {
        const out = await callDeepSeek(DEEPSEEK_FLASH_MODEL, systemPrompt, historySlice);
        if (out?.text) return { text: out.text, mode: "live_ai_failover", modelUsed: out.modelUsed };
      }
      throw gErr;
    }
  }

  if (DEEPSEEK_API_KEY) {
    const out = await callDeepSeek(DEEPSEEK_FLASH_MODEL, systemPrompt, historySlice);
    if (out?.text) return { text: out.text, mode: "live_ai", modelUsed: out.modelUsed };
  }

  return null;
}

function buildOfflineReply(dept, userMessage) {
  const tasks = getTickets().filter((t) => t.to_dept === dept.id && t.status !== "DONE");
  return [
    `**[${dept.viName} — Chế độ Offline nội bộ]**`,
    `Tôi đã ghi nhận yêu cầu của bạn: *"${userMessage}"*.`,
    ``,
    `Hiện chưa kết nối được Gemini API, nhưng theo quy trình chuẩn của **${dept.viName}**:`,
    `- **Vai trò chính:** ${dept.shortRole}`,
    `- **Đầu việc đang mở tại phòng:** ${tasks.length ? tasks.map((t) => `${t.ticket_id} (${t.title})`).join("; ") : "Chưa có việc tồn đọng"}`,
    `- **Bước tiếp theo:** Bạn có thể bấm nút **"Tạo việc từ tin nhắn này"** bên dưới để lưu lên Bảng công việc, hoặc copy lệnh \`@${dept.id.replace(/^\d+-/, "")} task ${userMessage}\` dán vào Antigravity để thực thi trực tiếp.`
  ].join("\n");
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = url.pathname;

    if (req.method === "GET" && pathname === "/api/state") {
      const departments = getDepartments();
      const tickets = getTickets();
      const meetings = getRecentMeetings(8);
      const interactions = buildInteractions(tickets, meetings);
      const allocated = departments.filter((d) => d.enabled).reduce((s, d) => s + d.daily_budget_cap_usd, 0);
      return sendJson(res, 200, {
        workspacePath: ROOT,
        aiConnected: Boolean(GEMINI_API_KEY || DEEPSEEK_API_KEY),
        providers: {
          gemini: Boolean(GEMINI_API_KEY),
          deepseek: Boolean(DEEPSEEK_API_KEY)
        },
        aiModel: DEEPSEEK_API_KEY && GEMINI_API_KEY
          ? `Hybrid (${DEEPSEEK_FLASH_MODEL} + ${GEMINI_MODEL})`
          : (DEEPSEEK_API_KEY ? DEEPSEEK_FLASH_MODEL : GEMINI_MODEL),
        company: {
          name: "Văn phòng AI Công ty của bạn",
          subtitle: "Solo Founder • Web / App / YouTube & Social",
          daily_budget_usd: 20.0,
          allocated_cap_usd: Number(allocated.toFixed(2))
        },
        departments,
        tickets,
        meetings,
        interactions,
        reports: getReports(30),
        linkedConversations: getLinkedConversations(),
        audit: getRecentAudit(20)
      });
    }

    if (req.method === "GET" && pathname.startsWith("/api/chat/")) {
      const deptId = path.basename(pathname.replace("/api/chat/", ""));
      return sendJson(res, 200, { deptId, messages: getChatHistory(deptId) });
    }

    if (req.method === "POST" && pathname === "/api/chat/clear") {
      const { deptId } = await readJsonBody(req);
      saveChatHistory(deptId, []);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "POST" && pathname === "/api/chat") {
      const { deptId, message, model, lang } = await readJsonBody(req);
      const depts = getDepartments();
      const dept = depts.find((d) => d.id === deptId);
      if (!dept) return sendJson(res, 404, { error: "Department not found" });
      if (!String(message || "").trim()) return sendJson(res, 400, { error: "Empty message" });

      const replyLang = lang === "en" ? "en" : "vi";
      const history = getChatHistory(deptId);
      const userMsg = { role: "user", text: String(message).trim(), timestamp: new Date().toISOString() };
      history.push(userMsg);

      const deptTickets = getTickets().filter((t) => t.to_dept === deptId && t.status !== "DONE").slice(0, 5);
      const legalExtra = deptId === "08-legal" && fs.existsSync(path.join(ROOT, "protocols", "LEGAL_COMPLIANCE_MATRIX.md"))
        ? "\n\n[LEGAL COMPLIANCE MATRIX]\n" + fs.readFileSync(path.join(ROOT, "protocols", "LEGAL_COMPLIANCE_MATRIX.md"), "utf8")
        : "";
      let mediaQaExtra = "";
      if (deptId === "13-media-qa-growth") {
        const qaPath = path.join(ROOT, "data", "video-qa-report.json");
        const saPath = path.join(ROOT, "data", "social-analytics.json");
        if (fs.existsSync(qaPath)) mediaQaExtra += "\n\n[LATEST D:\\Social VIDEO QA PROBE REPORT]\n" + fs.readFileSync(qaPath, "utf8").slice(0, 3500);
        if (fs.existsSync(saPath)) mediaQaExtra += "\n\n[POSTED SOCIAL ANALYTICS]\n" + fs.readFileSync(saPath, "utf8").slice(0, 2500);
      }

      const langInstruction = replyLang === "en"
        ? "Reply in clear, practical, natural ENGLISH like a helpful Senior colleague. Use concise headings and bullet points."
        : "Trả lời bằng TIẾNG VIỆT tự nhiên, rõ ràng, thực tế, dễ hiểu như đồng nghiệp Senior. Dùng tiêu đề ngắn và gạch đầu dòng hành động cụ thể.";

      const linkedExtra = formatLinkedForDept(deptId);
      const constitution = getGlobalConstitution().slice(0, 1200);
      const skillPluginRow = getDeptSkillsAndPlugins(deptId);
      const systemPrompt = [
        `You are the Senior Head of "${dept.enShortName || dept.enName}" (${dept.id} / ${dept.viName}) inside a 13-department AI Company OS.`,
        langInstruction,
        `Strictly obey [GLOBAL CONSTITUTION (GEMINI.md)] and leverage your [ASSIGNED SKILLS & PLUGINS].`,
        `For high-impact external actions (production deploy, public publishing, spend, legal commitments), explicitly note that Human CEO approval is required.`,
        `\n[GLOBAL CONSTITUTION (GEMINI.md)]\n${constitution}\n\n[CHARTER]\n${dept.docs.charter}\n\n[SOP]\n${dept.docs.sop}\n\n[KNOWLEDGE & LESSONS]\n${dept.docs.knowledge}\n${dept.docs.lessons}${skillPluginRow}${legalExtra}${mediaQaExtra}${linkedExtra}`,
        `\n[OPEN TICKETS IN THIS DEPARTMENT]\n${deptTickets.length ? deptTickets.map((t) => `- ${t.ticket_id} [${t.status}]: ${t.title}`).join("\n") : "None."}`
      ].join("\n");

      let replyText = "";
      let mode = "live_ai";
      let modelUsed = "offline";
      try {
        const result = await generateHybridReply({
          deptId,
          requestedModel: model || "auto",
          systemPrompt,
          historySlice: history.slice(-10)
        });
        if (result?.text) {
          replyText = result.text;
          mode = result.mode;
          modelUsed = result.modelUsed;
        } else {
          mode = "offline";
          replyText = buildOfflineReply(dept, userMsg.text);
        }
      } catch (err) {
        mode = "offline_fallback";
        replyText = buildOfflineReply(dept, userMsg.text) + `\n\n*(Ghi chú kỹ thuật: ${err.message})*`;
      }

      const aiMsg = { role: "assistant", text: replyText, mode, modelUsed, timestamp: new Date().toISOString() };
      history.push(aiMsg);
      saveChatHistory(deptId, history);
      appendAudit({ action: "chat", dept: deptId, mode, modelUsed });

      return sendJson(res, 200, { ok: true, reply: aiMsg, messages: history });
    }

    if (req.method === "POST" && pathname === "/api/company-goal") {
      const { goal, lang } = await readJsonBody(req);
      const goalText = String(goal || "").trim();
      if (!goalText) return sendJson(res, 400, { error: "Missing goal" });
      const isEn = lang === "en";

      let plan = null;
      if (GEMINI_API_KEY || DEEPSEEK_API_KEY) {
        try {
          const prompt = isEn
            ? `You are the Executive Board (01-exec) of a 12-department AI company (01-exec, 02-product, 03-eng, 04-qa-sec, 05-design, 06-mkt, 07-sales, 08-legal, 09-finance, 10-hr-km, 11-data, 12-it-ops).
The CEO set this goal: "${goalText}".
Break it into 3 to 5 concrete tasks assigned to the best departments.
Return ONLY valid JSON (no markdown):
{"summary":"1-sentence summary","tasks":[{"to_dept":"02-product","priority":"P1","title":"Short task title","description":"1-sentence description"}]}`
            : `Bạn là Ban Giám đốc (01-exec) của công ty AI 12 phòng ban (01-exec, 02-product, 03-eng, 04-qa-sec, 05-design, 06-mkt, 07-sales, 08-legal, 09-finance, 10-hr-km, 11-data, 12-it-ops).
Sếp vừa giao mục tiêu: "${goalText}".
Hãy chia mục tiêu này thành 3 đến 5 đầu việc cụ thể giao cho các phòng ban phù hợp nhất.
CHỈ TRẢ VỀ JSON THUẦN (không markdown) theo định dạng:
{"summary":"Tóm tắt 1 câu","tasks":[{"to_dept":"02-product","priority":"P1","title":"Tên việc ngắn gọn tiếng Việt","description":"Mô tả ngắn 1 câu"}]}`;
          const out = await generateHybridReply({
            deptId: "01-exec",
            requestedModel: "auto",
            systemPrompt: "Return ONLY valid JSON with no extra prose.",
            historySlice: [{ role: "user", text: prompt }]
          });
          const cleaned = (out?.text || "").replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
          plan = JSON.parse(cleaned);
        } catch {
          plan = null;
        }
      }

      if (!plan || !Array.isArray(plan.tasks) || !plan.tasks.length) {
        plan = {
          summary: `Đã phân rã mục tiêu "${goalText}" cho các phòng ban chủ chốt.`,
          tasks: [
            { to_dept: "02-product", priority: "P1", title: `Chốt yêu cầu & phạm vi MVP: ${goalText.slice(0, 60)}`, description: "Xác định tính năng lõi và những thứ cần cắt bỏ." },
            { to_dept: "03-eng", priority: "P1", title: `Lên phương án kỹ thuật cho: ${goalText.slice(0, 60)}`, description: "Chọn công nghệ tối ưu chi phí và dễ bảo trì." },
            { to_dept: "06-mkt", priority: "P2", title: `Kế hoạch truyền thông / nội dung cho: ${goalText.slice(0, 60)}`, description: "Chuẩn bị kịch bản YouTube/Shorts kéo người dùng." },
            { to_dept: "08-legal", priority: "P1", title: `Rà soát pháp lý & bản quyền: ${goalText.slice(0, 60)}`, description: "Kiểm tra Luật AI VN, PDPL và bản quyền nội dung." }
          ]
        };
      }

      const created = plan.tasks.map((t) =>
        createTicketRecord({
          from_dept: "01-exec",
          to_dept: DEPT_UI[t.to_dept] ? t.to_dept : "01-exec",
          priority: ["P0", "P1", "P2", "P3"].includes(t.priority) ? t.priority : "P1",
          title: t.title,
          description: t.description || ""
        })
      );

      return sendJson(res, 201, { ok: true, summary: plan.summary, created });
    }

    if (req.method === "POST" && pathname === "/api/meeting") {
      const { topic, deptIds, lang } = await readJsonBody(req);
      const topicText = String(topic || "").trim();
      if (!topicText) return sendJson(res, 400, { error: "Missing meeting topic" });
      const isEn = lang === "en";
      const allDepts = getDepartments();
      const selectedIds = Array.isArray(deptIds) && deptIds.length
        ? deptIds
        : ["02-product", "03-eng", "06-mkt", "13-media-qa-growth", "08-legal"];
      const participants = selectedIds
        .map((id) => allDepts.find((d) => d.id === id))
        .filter(Boolean);

      // Run in parallel batches of 4 so even 13-department All-Hands finishes quickly
      const allTickets = getTickets();
      const ownershipDoc = fs.existsSync(path.join(ROOT, "protocols", "PROJECT_OWNERSHIP.md"))
        ? fs.readFileSync(path.join(ROOT, "protocols", "PROJECT_OWNERSHIP.md"), "utf8")
        : "";
      const turns = [];
      const batchSize = 4;
      for (let i = 0; i < participants.length; i += batchSize) {
        const batch = participants.slice(i, i + batchSize);
        const priorContext = turns.length
          ? "\nKey points raised so far:\n" + turns.slice(-4).map((x) => `- ${x.deptName}: ${x.message.slice(0, 140)}`).join("\n")
          : "";
        const batchResults = await Promise.all(
          batch.map(async (dept) => {
            const myTickets = allTickets.filter((t) => t.to_dept === dept.id && t.status !== "DONE");
            const ticketSummary = myTickets.length
              ? myTickets.map((t) => `- ${t.ticket_id} [${t.status}]: ${t.title}`).join("\n")
              : "No open tickets right now (Available / Standby).";
            const linkedCtx = formatLinkedForDept(dept.id);
            const sys = isEn
              ? `You are the Senior Head of ${dept.enShortName} (${dept.id}) in our real 13-department AI Company. Answer strictly based on your ACTUAL charter, ACTUAL open tickets, ACTUAL migrated workflows, and project ownership below—NEVER invent fake projects or non-existent departments. Reply in 2-3 crisp ENGLISH sentences.\n\n[YOUR CHARTER]\n${dept.docs.charter.slice(0, 900)}\n\n[YOUR ACTUAL OPEN TICKETS]\n${ticketSummary}${linkedCtx}\n\n[COMPANY PROJECT OWNERSHIP]\n${ownershipDoc}`
              : `Bạn là Trưởng phòng Senior của ${dept.viName} (${dept.id}) trong Công ty AI 13 phòng ban thực tế của Sếp. BẮT BUỘC trả lời dựa đúng trên HỒ SƠ THẬT, ĐẦU VIỆC THẬT và CÁC CONVER/DỰ ÁN THẬT bên dưới — TUYỆT ĐỐI KHÔNG bịa dự án hay tên phòng không tồn tại. Trả lời ngắn gọn 2-3 câu bằng TIẾNG VIỆT.\n\n[HỒ SƠ PHÒNG BAN]\n${dept.docs.charter.slice(0, 900)}\n\n[ĐẦU VIỆC THẬT ĐANG MỞ TẠI PHÒNG]\n${ticketSummary}${linkedCtx}\n\n[BẢNG PHÂN CÔNG DỰ ÁN THẬT]\n${ownershipDoc}`;
            let msg = "";
            let modelUsed = "offline";
            try {
              const out = await generateHybridReply({
                deptId: dept.id,
                requestedModel: "auto",
                systemPrompt: sys,
                historySlice: [{ role: "user", text: `Meeting topic: ${topicText}${priorContext}` }]
              });
              if (out?.text) { msg = out.text.trim(); modelUsed = out.modelUsed; }
            } catch {
              msg = "";
            }
            if (!msg) {
              msg = isEn
                ? `[${dept.enShortName}] Key focus for "${topicText}": align with ${dept.enShortRole} SOP and coordinate handoffs.`
                : `[${dept.viName}] Đề xuất cho "${topicText}": triển khai theo quy trình ${dept.shortRole} và phối hợp bàn giao liên phòng.`;
            }
            return {
              deptId: dept.id,
              icon: dept.icon,
              deptName: isEn ? dept.enShortName : dept.viName,
              modelUsed,
              message: msg
            };
          })
        );
        turns.push(...batchResults);
      }

      // Executive Board final synthesis
      let executiveSummary = "";
      try {
        const sumSys = isEn
          ? "You are the Executive Board (01-exec). Summarize this multi-department meeting into a crisp 3-5 bullet action plan in ENGLISH naming exact owner departments and inter-department handoffs."
          : "Bạn là Ban Giám đốc (01-exec). Hãy chốt cuộc họp thành 3-5 gạch đầu dòng hành động rõ ràng bằng TIẾNG VIỆT, ghi rõ phòng nào chủ trì và bàn giao cho phòng nào.";
        const out = await generateHybridReply({
          deptId: "01-exec",
          requestedModel: "auto",
          systemPrompt: sumSys,
          historySlice: [{
            role: "user",
            text: `Topic: ${topicText}\n\nDiscussion (${turns.length} departments):\n${turns.map((x) => `${x.deptName}: ${x.message}`).join("\n\n")}`
          }]
        });
        if (out?.text) executiveSummary = out.text.trim();
      } catch {
        executiveSummary = "";
      }
      if (!executiveSummary) {
        executiveSummary = isEn
          ? `Executive Wrap-up: Convert the ${turns.length} department inputs into scoped tickets and route high-risk steps through CEO approval.`
          : `Chốt của Ban Giám đốc: Chuyển ý kiến của ${turns.length} phòng thành đầu việc cụ thể trên Bảng công việc và giữ cổng duyệt Sếp ở bước phát hành.`;
      }

      const meetingId = `MTG-${Date.now().toString().slice(-6)}`;
      const record = {
        meeting_id: meetingId,
        topic: topicText,
        participants: participants.map((p) => p.id),
        turns,
        executiveSummary,
        created_at: new Date().toISOString()
      };
      fs.writeFileSync(path.join(MEETINGS_DIR, `${meetingId}.json`), JSON.stringify(record, null, 2), "utf8");
      appendAudit({ action: "meeting", topic: topicText.slice(0, 60), participants: record.participants });
      return sendJson(res, 200, { ok: true, ...record });
    }

    if (req.method === "POST" && pathname === "/api/departments/toggle") {
      const { id, enabled } = await readJsonBody(req);
      const safeId = path.basename(String(id || ""));
      const policyPath = path.join(DEPTS_DIR, safeId, "POLICY.yaml");
      if (!fs.existsSync(policyPath)) return sendJson(res, 404, { error: "Không tìm thấy phòng ban" });
      let raw = fs.readFileSync(policyPath, "utf8");
      raw = raw.replace(/^enabled:\s*(true|false)/m, `enabled: ${Boolean(enabled)}`);
      fs.writeFileSync(policyPath, raw, "utf8");
      appendAudit({ action: "dept_toggle", dept: safeId, enabled: Boolean(enabled) });
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "POST" && pathname === "/api/tickets") {
      const body = await readJsonBody(req);
      const ticket = createTicketRecord({
        title: body.title || "Đầu việc mới từ Sếp",
        description: body.description || "",
        from_dept: body.from_dept || "ceo",
        to_dept: body.to_dept || "01-exec",
        priority: body.priority || "P1",
        status: body.status || "OPEN"
      });
      return sendJson(res, 201, { ok: true, ticket });
    }

    if (req.method === "POST" && pathname === "/api/tickets/execute") {
      const { ticket_id, lang } = await readJsonBody(req);
      const safeId = path.basename(String(ticket_id || ""));
      const file = path.join(TICKETS_DIR, `${safeId}.json`);
      if (!fs.existsSync(file)) return sendJson(res, 404, { error: "Ticket not found" });
      const ticket = JSON.parse(fs.readFileSync(file, "utf8"));
      const dept = getDepartments().find((d) => d.id === ticket.to_dept);
      if (!dept) return sendJson(res, 404, { error: "Owner department not found" });
      const isEn = lang === "en";

      const linkedCtx = formatLinkedForDept(dept.id);
      const sys = isEn
        ? `You are the Senior Head of ${dept.enShortName} (${dept.id}). Execute the assigned ticket thoroughly and produce a clear, actionable Markdown deliverable report for the Human CEO (Executive Summary, Concrete Action Plan / Steps, Timeline & KPIs, Risks & Next Handoff).\n\n[CHARTER]\n${dept.docs.charter.slice(0, 900)}${linkedCtx}`
        : `Bạn là Trưởng phòng Senior của ${dept.viName} (${dept.id}). Hãy THỰC THI ngay nhiệm vụ được giao và viết một bản BÁO CÁO / KẾ HOẠCH hoàn chỉnh bằng TIẾNG VIỆT (chuẩn Markdown: Tóm tắt mục tiêu, Kế hoạch hành động chi tiết từng bước, Chỉ số đo lường KPI, Rủi ro & Đề xuất bàn giao phòng kế tiếp) để trình Sếp duyệt.\n\n[HỒ SƠ PHÒNG BAN]\n${dept.docs.charter.slice(0, 900)}${linkedCtx}`;

      let bodyText = "";
      let modelUsed = "offline";
      try {
        const out = await generateHybridReply({
          deptId: dept.id,
          requestedModel: "auto",
          systemPrompt: sys,
          historySlice: [{
            role: "user",
            text: `Ticket ${ticket.ticket_id} (${ticket.priority}): ${ticket.title}\nDescription: ${ticket.description || "Execute per SOP"}\nAcceptance Criteria: ${(ticket.acceptance_criteria || []).join("; ")}`
          }]
        });
        if (out?.text) { bodyText = out.text.trim(); modelUsed = out.modelUsed; }
      } catch {
        bodyText = "";
      }
      if (!bodyText) {
        bodyText = isEn
          ? `## Deliverable Draft\nExecuted **${ticket.title}** according to ${dept.enShortName} SOP. Ready for CEO review.`
          : `## Bản kế hoạch đề xuất\nĐã lập khung triển khai cho **${ticket.title}** theo quy trình của ${dept.viName}. Mời Sếp xem và duyệt.`;
      }

      const filename = `${ticket.ticket_id}_${dept.id}.md`;
      const header = [
        `# ${ticket.title}`,
        ``,
        `- **${isEn ? "Ticket" : "Mã việc"}:** ${ticket.ticket_id}`,
        `- **${isEn ? "Department" : "Phòng báo cáo"}:** ${dept.icon} ${isEn ? dept.enShortName : dept.viName} (${dept.id})`,
        `- **Model:** \`${modelUsed}\``,
        `- **Created:** ${new Date().toISOString().slice(0, 19).replace("T", " ")}`,
        ``,
        `---`,
        ``,
        bodyText
      ].join("\n");

      fs.writeFileSync(path.join(REPORTS_DIR, filename), header, "utf8");
      const needsCeo = requiresHumanCeoApproval(ticket);
      ticket.deliverables = Array.from(new Set([...(ticket.deliverables || []), `projects/reports/${filename}`]));

      if (needsCeo) {
        ticket.status = "NEEDS_HUMAN_APPROVAL";
        ticket.comments.push({
          author: dept.id,
          timestamp: new Date().toISOString(),
          message: `Submitted major deliverable projects/reports/${filename} — escalated for Human CEO approval.`
        });
        appendAudit({ action: "report_escalated_ceo", dept: dept.id, ticket_id: ticket.ticket_id, modelUsed });
      } else {
        ticket.status = "DONE";
        ticket.comments.push({
          author: "01-exec",
          timestamp: new Date().toISOString(),
          message: `Auto-approved by Executive Board (routine internal deliverable): projects/reports/${filename}`
        });
        appendAudit({ action: "exec_auto_approved", dept: "01-exec", ticket_id: ticket.ticket_id, modelUsed });
      }

      ticket.updated_at = new Date().toISOString();
      fs.writeFileSync(file, JSON.stringify(ticket, null, 2), "utf8");

      return sendJson(res, 200, {
        ok: true,
        approvedBy: needsCeo ? "NEEDS_CEO" : "01-exec",
        ticket,
        report: { filename, relPath: `projects/reports/${filename}`, content: header }
      });
    }

    if (req.method === "POST" && pathname === "/api/exec/auto-triage") {
      const tickets = getTickets();
      let autoApproved = 0;
      let keptForCeo = 0;
      for (const tk of tickets) {
        if (tk.status !== "NEEDS_HUMAN_APPROVAL") continue;
        if (!requiresHumanCeoApproval(tk)) {
          tk.status = "DONE";
          tk.comments.push({
            author: "01-exec",
            timestamp: new Date().toISOString(),
            message: "Auto-approved by Executive Board during CEO Inbox triage (minor/internal item)."
          });
          tk.updated_at = new Date().toISOString();
          fs.writeFileSync(path.join(TICKETS_DIR, `${tk.ticket_id}.json`), JSON.stringify(tk, null, 2), "utf8");
          autoApproved++;
        } else {
          keptForCeo++;
        }
      }
      appendAudit({ action: "exec_triage", dept: "01-exec", status: `approved:${autoApproved},ceo:${keptForCeo}` });
      return sendJson(res, 200, { ok: true, autoApproved, keptForCeo });
    }

    if (req.method === "POST" && pathname === "/api/exec/autopilot") {
      const { lang } = await readJsonBody(req);
      const isEn = lang === "en";
      const allDepts = getDepartments();
      const openTickets = getTickets().filter((tk) => tk.status === "OPEN" || tk.status === "IN_PROGRESS");

      const completed = [];
      const batchSize = 4;
      for (let i = 0; i < openTickets.length; i += batchSize) {
        const batch = openTickets.slice(i, i + batchSize);
        const batchRes = await Promise.all(
          batch.map(async (ticket) => {
            const dept = allDepts.find((d) => d.id === ticket.to_dept);
            if (!dept) return null;
            const linkedCtx = formatLinkedForDept(dept.id);
            const sys = isEn
              ? `You are the Senior Head of ${dept.enShortName} (${dept.id}). Execute the assigned ticket concisely and output an actionable Markdown report (Summary, Concrete Steps, KPIs, Risks).\n\n[CHARTER]\n${dept.docs.charter.slice(0, 700)}${linkedCtx}`
              : `Bạn là Trưởng phòng Senior của ${dept.viName} (${dept.id}). Hãy thực thi nhiệm vụ được giao và viết báo cáo ngắn gọn, thực chiến bằng TIẾNG VIỆT (Tóm tắt, Các bước làm cụ thể, KPI, Rủi ro).\n\n[HỒ SƠ PHÒNG BAN]\n${dept.docs.charter.slice(0, 700)}${linkedCtx}`;
            let bodyText = "";
            let modelUsed = "offline";
            try {
              const out = await generateHybridReply({
                deptId: dept.id,
                requestedModel: "auto",
                systemPrompt: sys,
                historySlice: [{ role: "user", text: `Ticket ${ticket.ticket_id}: ${ticket.title}\n${ticket.description || ""}` }]
              });
              if (out?.text) { bodyText = out.text.trim(); modelUsed = out.modelUsed; }
            } catch { bodyText = ""; }
            if (!bodyText) {
              bodyText = isEn ? `Completed **${ticket.title}** per SOP.` : `Đã hoàn thành kế hoạch cho **${ticket.title}** theo quy trình ${dept.viName}.`;
            }

            const filename = `${ticket.ticket_id}_${dept.id}.md`;
            const header = `# ${ticket.title}\n\n- **${isEn ? "Ticket" : "Mã việc"}:** ${ticket.ticket_id}\n- **${isEn ? "Department" : "Phòng báo cáo"}:** ${dept.icon} ${isEn ? dept.enShortName : dept.viName} (${dept.id})\n- **Model:** \`${modelUsed}\`\n- **Created:** ${new Date().toISOString().slice(0, 19).replace("T", " ")}\n\n---\n\n${bodyText}`;
            fs.writeFileSync(path.join(DRAFTS_DIR, filename), header, "utf8");

            const needsCeo = requiresHumanCeoApproval(ticket);
            ticket.deliverables = Array.from(new Set([...(ticket.deliverables || []), `projects/reports/dept-drafts/${filename}`]));
            ticket.status = needsCeo ? "NEEDS_HUMAN_APPROVAL" : "DONE";
            ticket.comments.push({
              author: "01-exec",
              timestamp: new Date().toISOString(),
              message: needsCeo
                ? `Autopilot completed projects/reports/${filename} — flagged for CEO decision.`
                : `Autopilot completed & auto-approved by Executive Board: projects/reports/${filename}`
            });
            ticket.updated_at = new Date().toISOString();
            fs.writeFileSync(path.join(TICKETS_DIR, `${ticket.ticket_id}.json`), JSON.stringify(ticket, null, 2), "utf8");
            return { ticket_id: ticket.ticket_id, dept: isEn ? dept.enShortName : dept.viName, title: ticket.title, filename, needsCeo, snippet: bodyText.slice(0, 260) };
          })
        );
        completed.push(...batchRes.filter(Boolean));
      }

      // Executive Board synthesizes ONE SINGLE Master Executive Report (never dumps raw drafts on CEO!)
      let masterReportFile = "";
      let ceoMessage = "";
      if (completed.length) {
        const masterSys = isEn
          ? "You are the Executive Director (01-exec). Consolidate multiple department drafts into ONE single, crisp, deduplicated Master Report for the CEO in ENGLISH. Structure: (1) 3-line BLUF Summary, (2) Unified Action Plan (merge overlapping department items cleanly), (3) Key KPIs & Risks, (4) Top 1-2 Decisions Needed from CEO."
          : "Bạn là Giám đốc điều hành (01-exec). Hãy tổng hợp các bản nháp của các phòng ban thành DUY NHẤT 1 BẢN BÁO CÁO TỔNG HỢP gọn gàng, loại bỏ trùng lặp để trình Sếp bằng TIẾNG VIỆT. Cấu trúc bắt buộc: (1) Tóm tắt 3 dòng (BLUF), (2) Kế hoạch hành động hợp nhất (gộp các phần trùng lặp), (3) KPI & Rủi ro chính, (4) Đúng 1–2 câu hỏi chốt cần Sếp duyệt.";
        let masterBody = "";
        try {
          const mOut = await generateHybridReply({
            deptId: "01-exec",
            requestedModel: "auto",
            systemPrompt: masterSys,
            historySlice: [{
              role: "user",
              text: `Synthesize these ${completed.length} department drafts into ONE unified Master Executive Report:\n\n` +
                completed.map((c) => `### ${c.dept} (${c.ticket_id}): ${c.title}\n${c.snippet}`).join("\n\n")
            }]
          });
          if (mOut?.text) masterBody = mOut.text.trim();
        } catch { masterBody = ""; }
        if (!masterBody) {
          masterBody = completed.map((c) => `- **${c.dept} (${c.ticket_id}):** ${c.title}`).join("\n");
        }

        const stamp = new Date().toISOString().slice(0, 10);
        masterReportFile = `EXEC_MASTER_${stamp}_${Date.now().toString().slice(-4)}.md`;
        const masterDoc = [
          `# ${isEn ? "Master Executive Report" : "Báo cáo Tổng hợp của Giám đốc"} (${stamp})`,
          ``,
          `- **${isEn ? "Department" : "Phòng báo cáo"}:** 🧭 ${isEn ? "Executive Board" : "Ban Giám đốc"} (01-exec)`,
          `- **${isEn ? "Consolidated Drafts" : "Đã gộp từ"}:** ${completed.length} ${isEn ? "department drafts" : "bản nháp phòng ban"} (${completed.map((c) => c.ticket_id).join(", ")})`,
          ``,
          `---`,
          ``,
          masterBody
        ].join("\n");
        fs.writeFileSync(path.join(REPORTS_DIR, masterReportFile), masterDoc, "utf8");

        const execSys = isEn
          ? "You are the Executive Director (01-exec) messaging the Human CEO directly. In 4-5 short lines MAX, say you consolidated all department work into 1 Master Report in 📁 Reports and ask ONLY the 1-2 key decisions needed."
          : "Bạn là Giám đốc điều hành (01-exec) nhắn tin riêng ngắn gọn tối đa 5 dòng cho Sếp: báo đã gộp toàn bộ đầu việc vào 1 bản Báo cáo Tổng hợp duy nhất trong 📁 Báo cáo, tự duyệt việc nhỏ, và CHỈ hỏi đúng 1–2 câu chốt quan trọng nhất.";
        try {
          const out = await generateHybridReply({
            deptId: "01-exec",
            requestedModel: "auto",
            systemPrompt: execSys,
            historySlice: [{ role: "user", text: `Master Report (${masterReportFile}):\n${masterBody.slice(0, 1400)}` }]
          });
          if (out?.text) ceoMessage = out.text.trim();
        } catch { ceoMessage = ""; }
      }
      if (!ceoMessage) {
        ceoMessage = isEn
          ? `Hi CEO! I've coordinated ${completed.length} open tasks across departments and saved all reports in 📁 Reports. Everything routine is approved — let me know which direction you want to prioritize next!`
          : `Chào Sếp! Em đã cho các phòng hoàn thành xong ${completed.length} đầu việc đang chờ, tự duyệt trước các kế hoạch nội bộ và lưu toàn bộ tài liệu vào mục 📁 Báo cáo. Sếp xem qua rồi nhắn em biết hướng nào Sếp muốn ưu tiên chạy trước nhé!`;
      }

      const execHistory = getChatHistory("01-exec");
      execHistory.push({
        role: "assistant",
        text: ceoMessage,
        mode: "exec_autopilot",
        modelUsed: "01-exec Autopilot",
        timestamp: new Date().toISOString()
      });
      saveChatHistory("01-exec", execHistory);
      appendAudit({ action: "exec_autopilot", dept: "01-exec", status: `completed:${completed.length}` });

      return sendJson(res, 200, { ok: true, count: completed.length, completed, ceoMessage });
    }

    if (req.method === "POST" && pathname === "/api/reports/executive-digest") {
      const { lang } = await readJsonBody(req);
      const isEn = lang === "en";
      const reports = getReports(10);
      const tickets = getTickets();
      const digestInput = reports.length
        ? reports.slice(0, 6).map((r) => `### ${r.title} (${r.author})\n${r.content.slice(0, 700)}`).join("\n\n")
        : tickets.slice(0, 6).map((t) => `- ${t.ticket_id} [${t.status}] -> ${t.to_dept}: ${t.title}`).join("\n");

      const sys = isEn
        ? "You are the Executive Board (01-exec) reporting directly to the Human CEO. Synthesize all department reports into a crisp 1-page Executive Report (BLUF Summary, Top Deliverables Ready for Approval, Blockers/Risks, Recommended Next 3 Actions) in ENGLISH."
        : "Bạn là Ban Giám đốc (01-exec) báo cáo trực tiếp cho Sếp (CEO). Hãy tổng hợp toàn bộ báo cáo của các phòng ban thành 1 bản BÁO CÁO TỔNG HỢP 1 trang bằng TIẾNG VIỆT (Tóm tắt nhanh, Các kế hoạch đã nộp chờ Sếp duyệt, Rủi ro/Cảnh báo, 3 hành động ưu tiên tiếp theo).";

      let content = "";
      let modelUsed = "offline";
      try {
        const out = await generateHybridReply({
          deptId: "01-exec",
          requestedModel: "auto",
          systemPrompt: sys,
          historySlice: [{ role: "user", text: `Synthesize current company reports:\n\n${digestInput}` }]
        });
        if (out?.text) { content = out.text.trim(); modelUsed = out.modelUsed; }
      } catch {
        content = "";
      }
      if (!content) {
        content = isEn
          ? `Executive Digest covering ${reports.length} submitted reports and ${tickets.length} tickets.`
          : `Báo cáo tổng hợp gồm ${reports.length} tài liệu đã nộp và ${tickets.length} đầu việc toàn công ty.`;
      }

      const stamp = new Date().toISOString().slice(0, 10);
      const filename = `EXEC_DIGEST_${stamp}_${Date.now().toString().slice(-4)}.md`;
      const fullDoc = [
        `# ${isEn ? "Executive Company Report" : "Báo cáo Tổng hợp của Ban Giám đốc"} (${stamp})`,
        ``,
        `- **${isEn ? "Department" : "Phòng báo cáo"}:** 🧭 ${isEn ? "Executive Board" : "Ban Giám đốc"} (01-exec)`,
        `- **Model:** \`${modelUsed}\``,
        ``,
        `---`,
        ``,
        content
      ].join("\n");

      fs.writeFileSync(path.join(REPORTS_DIR, filename), fullDoc, "utf8");
      appendAudit({ action: "executive_digest", dept: "01-exec", modelUsed });
      return sendJson(res, 200, { ok: true, filename, content: fullDoc });
    }

    if (req.method === "POST" && pathname === "/api/tickets/update") {
      const { ticket_id, status, comment } = await readJsonBody(req);
      const file = path.join(TICKETS_DIR, `${path.basename(String(ticket_id || ""))}.json`);
      if (!fs.existsSync(file)) return sendJson(res, 404, { error: "Không tìm thấy phiếu việc" });
      const ticket = JSON.parse(fs.readFileSync(file, "utf8"));
      if (status) ticket.status = status;
      if (comment) {
        ticket.comments.push({ author: "ceo", timestamp: new Date().toISOString(), message: String(comment) });
      }
      ticket.updated_at = new Date().toISOString();
      fs.writeFileSync(file, JSON.stringify(ticket, null, 2), "utf8");
      appendAudit({ action: "ticket_update", ticket_id: ticket.ticket_id, status: ticket.status });
      return sendJson(res, 200, { ok: true, ticket });
    }

    if (req.method === "POST" && pathname === "/api/learn") {
      const { dept, title, root_cause, prevention_rule } = await readJsonBody(req);
      const safeDept = path.basename(String(dept || ""));
      const lessonsPath = path.join(DEPTS_DIR, safeDept, "LESSONS.md");
      if (!fs.existsSync(lessonsPath)) return sendJson(res, 404, { error: "Không tìm thấy phòng ban" });
      const date = new Date().toISOString().slice(0, 10);
      const entry = `\n### [${date}] ${title || "Bài học mới"}\n- **Root Cause:** ${root_cause || "Rút kinh nghiệm thực tế"}\n- **Prevention Rule:** ${prevention_rule || "Áp dụng cho các lần sau"}\n- **Status:** CANDIDATE_FOR_SOP\n`;
      fs.appendFileSync(lessonsPath, entry, "utf8");
      appendAudit({ action: "lesson_logged", dept: safeDept });
      return sendJson(res, 201, { ok: true });
    }

    let filePath = path.join(PUBLIC_DIR, pathname === "/" ? "index.html" : pathname);
    if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(PUBLIC_DIR, "index.html");
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    sendJson(res, 500, { error: err.message || "Lỗi máy chủ nội bộ" });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  const activeProviders = [DEEPSEEK_API_KEY ? "DeepSeek" : null, GEMINI_API_KEY ? "Gemini" : null].filter(Boolean).join(" + ") || "Offline";
  console.log(`[D:\\AICompany] Virtual Office running at http://localhost:${PORT} (AI: ${activeProviders})`);
});
