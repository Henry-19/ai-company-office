let STATE = null;
let ACTIVE_VIEW = "floor";
let SELECTED_DEPT = "01-exec";
let ACTIVE_DOC_TAB = "charter";
let CHAT_CACHE = {};
let LANG = localStorage.getItem("ai_company_lang") || "vi";
let THEME = localStorage.getItem("ai_company_theme") || "light";
let OFFICE_MAP = null;
let MEETING_SELECTED = new Set(["02-product", "03-eng", "06-mkt", "08-legal"]);

const I18N = {
  vi: {
    appTitle: "Văn phòng AI Công ty của bạn",
    navFloor: "🏢 Sảnh văn phòng",
    navChat: "💬 Trò chuyện phòng ban",
    navMeeting: "🗣️ Phòng họp",
    navReports: "📁 Báo cáo",
    navInbox: "✅ Cần bạn duyệt",
    reportsTitle: "📁 Kho Báo cáo & Kế hoạch (D:\\AICompany\\projects\\reports\\)",
    reportsDesc: "Tất cả kế hoạch, tài liệu do các phòng ban thực thi và báo cáo tổng hợp của Ban Giám đốc đều lưu tại đây để Sếp đọc và duyệt.",
    btnExecDigest: "📑 Ban Giám đốc tổng hợp báo cáo",
    execDigestRunning: "⏳ Ban Giám đốc đang tổng hợp...",
    btnExecuteReport: "🚀 Thực thi & Nộp báo cáo",
    executingReport: "⏳ Phòng đang làm báo cáo...",
    noReportsYet: "Chưa có báo cáo nào được nộp. Hãy bấm '🚀 Thực thi & Nộp báo cáo' ở bất kỳ đầu việc nào!",
    selectReportHint: "Chọn một báo cáo bên trái để đọc nội dung chi tiết.",
    btnAskReport: "💬 Hỏi thêm phòng báo cáo",
    btnExecTriage: "🧭 Giám đốc tự lọc & duyệt việc nhỏ",
    btnAutopilot: "🤖 Giám đốc tự chạy hết & nhắn hỏi Sếp",
    autopilotRunning: "⏳ Giám đốc đang điều phối các phòng làm việc...",
    lblShowDrafts: "Hiện nháp từng phòng",
    mapTitle: "🗺️ Bản đồ Văn phòng 2D (Bấm nhân vật vào phòng • Đường kẻ = đang tương tác)",
    tabInteractions: "🔗 Tương tác",
    tabAudit: "⚡ Hoạt động",
    feedEmpty: "Chưa có hoạt động mới.",
    interactionsEmpty: "Chưa có luồng tương tác liên phòng.",
    roomInteractionsTitle: "🔗 Tương tác của phòng này",
    noRoomInteractions: "Phòng này chưa có bàn giao chéo nào.",
    roomConversTitle: "📚 Conver đã chuyển vào phòng",
    noRoomConvers: "Chưa có conver Antigravity nào gắn vào phòng này.",
    meetingTitle: "🗣️ Phòng Họp Công Ty (Không giới hạn số phòng)",
    meetingDesc: "Chọn bao nhiêu phòng tùy ý (hoặc bấm Họp toàn công ty 13 phòng) — các Trưởng phòng sẽ họp song song rồi Ban Giám đốc chốt kế hoạch hành động.",
    meetingPlaceholder: "Ví dụ: Kế hoạch quý này để ra mắt Web App + đạt 1,000 followers trong 2 tuần...",
    meetingSubmit: "🗣️ Bắt đầu họp",
    meetingRunning: "⏳ Các trưởng phòng đang họp song song...",
    execWrap: "🧭 Chốt của Ban Giám đốc",
    meetingToTasks: "✨ Tự động tạo việc từ biên bản họp này",
    meetingHistoryTitle: "📜 Biên bản các cuộc họp gần đây",
    presetAll: "🌐 Toàn công ty (13 phòng)",
    presetWebApp: "💻 Team Web/App (6 phòng)",
    presetSocial: "🎬 Team YouTube & MXH (6 phòng)",
    presetClear: "🗑️ Bỏ chọn hết",
    selectedCount: (n) => `Đang chọn ${n} phòng`,
    aiOnline: "● AI Trực tuyến",
    aiOffline: "● Chế độ Offline (Chưa có API Key)",
    heroTitle: "Giao việc nhanh cho cả công ty",
    heroDesc: "Chỉ cần nói mục tiêu bằng ngôn ngữ tự nhiên — Ban Giám đốc sẽ tự chia việc về đúng các phòng ban (Sản phẩm, Thiết kế, Kỹ thuật, Marketing, Pháp chế...).",
    goalPlaceholder: "Ví dụ: Làm web app học từ vựng tiếng Anh và 3 video YouTube giới thiệu...",
    goalSubmit: "✨ Chia việc tự động",
    goalSplitting: "⏳ Ban Giám đốc đang chia việc...",
    lblActiveDepts: "Phòng ban hoạt động",
    lblOpenTasks: "Đầu việc đang chạy",
    lblHitlTasks: "Đang chờ Sếp duyệt",
    lblBudget: "Hạn mức AI mỗi ngày",
    searchPlaceholder: "🔍 Tìm nhanh phòng ban (vd: Kỹ thuật, YouTube, Pháp chế...)",
    tierCore: "⭐ Khối Cốt lõi (Sản phẩm, Kỹ thuật & Điều hành)",
    tierGrowth: "🚀 Khối Tăng trưởng (Thiết kế, YouTube & Kinh doanh)",
    tierGov: "🛡️ Khối Quản trị (Pháp chế, Tài chính, Tự học & Hạ tầng)",
    stateIdle: "Đang rảnh",
    statePaused: "Tạm nghỉ",
    stateBusy: (n) => `Đang làm ${n} việc`,
    stateHitl: (n) => `Chờ duyệt (${n})`,
    doingLabel: "Đang làm gì:",
    idleActivity: "Sẵn sàng nhận câu hỏi hoặc đầu việc mới từ bạn.",
    enterChat: "Vào trò chuyện →",
    railTitle: "13 Phòng ban",
    deptOpen: "Đang mở",
    deptPaused: "Tạm nghỉ",
    btnDocs: "📄 Hồ sơ & Quy trình",
    btnClear: "🗑️ Xóa chat",
    chatPlaceholder: "Hỏi trưởng phòng bất cứ điều gì... (Enter để gửi, Shift+Enter xuống dòng)",
    btnSend: "Gửi",
    thinking: "⏳ Trưởng phòng đang suy nghĩ và tra cứu quy trình...",
    welcomeTitle: (name) => `Xin chào Sếp! Đây là ${name}`,
    welcomeDesc: (role) => `${role}. Hãy gõ câu hỏi bên dưới hoặc bấm vào gợi ý nhanh để bắt đầu ngay.`,
    btnSaveTask: "📌 Lưu thành việc",
    btnHandoff: "↪️ Chuyển phòng",
    btnCopyAgy: "📋 Copy gửi Antigravity",
    panelTasks: "Việc tại phòng này",
    quickTaskPlaceholder: "+ Thêm đầu việc mới...",
    btnAdd: "Thêm",
    noDeptTasks: "Chưa có đầu việc nào tại phòng này.",
    btnMarkDone: "✅ Xong",
    inboxTitle: "Việc cần bạn quyết định (Cổng duyệt Sếp)",
    inboxDesc: "Mọi hành động quan trọng (đăng video, deploy, chi phí, cảnh báo Pháp chế/Bảo mật) đều dừng tại đây chờ bạn bấm duyệt.",
    inboxEmpty: "🎉 Tuyệt vời! Hiện không có mục nào đang chờ Sếp duyệt.",
    allTasksTitle: "Tất cả công việc toàn công ty",
    btnApprove: "✅ Đồng ý / Hoàn thành",
    btnReject: "❌ Yêu cầu sửa",
    close: "✕ Đóng",
    tabs: { charter: "Nhiệm vụ", sop: "Quy trình (SOP)", knowledge: "Kiến thức Senior", lessons: "Bài học tự học", policy: "Cài đặt (YAML)" },
    lessonHeading: "Ghi bài học mới để phòng ban tự rút kinh nghiệm lần sau:",
    lessonTitlePh: "Tiêu đề bài học (vd: Luôn kiểm tra bản quyền nhạc trước khi dựng)",
    lessonRulePh: "Quy tắc ghi nhớ cho các lần sau...",
    lessonSave: "💾 Lưu vào bộ nhớ phòng ban",
    handoffTitle: "↪️ Chuyển việc sang phòng ban khác",
    handoffDeptLabel: "Chọn phòng ban nhận việc:",
    handoffTaskLabel: "Tiêu đề đầu việc:",
    handoffSubmit: "Gửi phiếu bàn giao",
    defaultModelLabel: "Mặc định",
    models: [
      { v: "auto", l: "🤖 Tự động (Tối ưu)" },
      { v: "deepseek-flash", l: "🐋 DeepSeek Flash (Code/Luật)" },
      { v: "deepseek-v4-pro", l: "🧠 DeepSeek V4 Pro (Chuyên sâu)" },
      { v: "gemini-3.5-flash-lite", l: "⚡ Gemini 3.5 Lite (Siêu nhanh)" }
    ],
    statusMap: {
      OPEN: "Đang chờ làm", IN_PROGRESS: "Đang thực hiện", BLOCKED: "Bị chặn",
      VETOED: "Cảnh báo (Veto)", NEEDS_HUMAN_APPROVAL: "Chờ Sếp duyệt", DONE: "Hoàn thành"
    }
  },
  en: {
    appTitle: "AI Company Virtual Office",
    navFloor: "🏢 Office Floor",
    navChat: "💬 Department Chat",
    navMeeting: "🗣️ Meeting Room",
    navReports: "📁 Reports",
    navInbox: "✅ Needs Approval",
    reportsTitle: "📁 Company Reports & Deliverables (D:\\AICompany\\projects\\reports\\)",
    reportsDesc: "All plans and deliverables produced by departments—plus Executive Board roll-up reports—are saved here for CEO review.",
    btnExecDigest: "📑 Executive Board Roll-Up Report",
    execDigestRunning: "⏳ Executive Board compiling report...",
    btnExecuteReport: "🚀 Execute & Submit Report",
    executingReport: "⏳ Executing & writing report...",
    noReportsYet: "No reports submitted yet. Click '🚀 Execute & Submit Report' on any open ticket!",
    selectReportHint: "Select a report on the left to read its full contents.",
    btnAskReport: "💬 Ask Author Department",
    btnExecTriage: "🧭 Let Executive Auto-Approve Minor Items",
    btnAutopilot: "🤖 Executive Autopilot & Brief CEO",
    autopilotRunning: "⏳ Executive is running all open tasks...",
    lblShowDrafts: "Show department drafts",
    mapTitle: "🗺️ Interactive 2D Office Floor (Click avatar to enter room • Dashed lines = live handoffs)",
    tabInteractions: "🔗 Interactions",
    tabAudit: "⚡ Activity",
    feedEmpty: "No recent activity yet.",
    interactionsEmpty: "No cross-department interactions yet.",
    roomInteractionsTitle: "🔗 Room Interactions (In / Out)",
    noRoomInteractions: "No cross-department handoffs for this room yet.",
    roomConversTitle: "📚 Migrated Antigravity Workflows",
    noRoomConvers: "No linked Antigravity conversations in this room yet.",
    meetingTitle: "🗣️ Company Meeting Room (Unlimited Departments)",
    meetingDesc: "Pick any number of departments (or launch a 13-department All-Hands) — Senior Heads discuss in parallel and the Executive Board locks a concrete action plan.",
    meetingPlaceholder: "e.g., Plan this sprint to ship our Web App + hit 1,000 followers in 14 days...",
    meetingSubmit: "🗣️ Start Meeting",
    meetingRunning: "⏳ Department heads are discussing in parallel...",
    execWrap: "🧭 Executive Board Wrap-Up",
    meetingToTasks: "✨ Auto-Create Tasks from This Meeting",
    meetingHistoryTitle: "📜 Recent Meeting Minutes",
    presetAll: "🌐 All-Hands (13 Depts)",
    presetWebApp: "💻 Web/App Team (6 Depts)",
    presetSocial: "🎬 YouTube & Social Team (6 Depts)",
    presetClear: "🗑️ Clear All",
    selectedCount: (n) => `${n} departments selected`,
    aiOnline: "● AI Online",
    aiOffline: "● Offline Mode (No API Key)",
    heroTitle: "Assign a Company-Wide Goal",
    heroDesc: "Describe your goal in plain language — the Executive Board automatically splits it into actionable tasks across Product, Design, Engineering, Marketing, and Legal.",
    goalPlaceholder: "e.g., Launch a vocabulary web app and 3 YouTube intro videos...",
    goalSubmit: "✨ Auto-Plan Tasks",
    goalSplitting: "⏳ Executive Board is planning...",
    lblActiveDepts: "Active Departments",
    lblOpenTasks: "Open Tasks",
    lblHitlTasks: "Awaiting CEO Approval",
    lblBudget: "Daily AI Budget Cap",
    searchPlaceholder: "🔍 Filter departments (e.g., Engineering, YouTube, Legal...)",
    tierCore: "⭐ Core Track (Executive, Product, Engineering & QA)",
    tierGrowth: "🚀 Growth Track (Design, Marketing/YouTube & Sales)",
    tierGov: "🛡️ Governance & Ops (Legal, Finance, Learning, Data & SRE)",
    stateIdle: "Available",
    statePaused: "Paused",
    stateBusy: (n) => `${n} active`,
    stateHitl: (n) => `Needs approval (${n})`,
    doingLabel: "Current focus:",
    idleActivity: "Ready for your questions or next assignment.",
    enterChat: "Open chat →",
    railTitle: "13 Departments",
    deptOpen: "Active",
    deptPaused: "Paused",
    btnDocs: "📄 Charter & SOP",
    btnClear: "🗑️ Clear",
    chatPlaceholder: "Ask this department head anything... (Enter to send, Shift+Enter for newline)",
    btnSend: "Send",
    thinking: "⏳ Department head is thinking and checking SOPs...",
    welcomeTitle: (name) => `Welcome, CEO! This is ${name}`,
    welcomeDesc: (role) => `${role}. Type any question below or click a quick prompt to start immediately.`,
    btnSaveTask: "📌 Save as Task",
    btnHandoff: "↪️ Hand off",
    btnCopyAgy: "📋 Copy for Antigravity",
    panelTasks: "Department Tasks",
    quickTaskPlaceholder: "+ Add a new task...",
    btnAdd: "Add",
    noDeptTasks: "No tasks in this department yet.",
    btnMarkDone: "✅ Done",
    inboxTitle: "CEO Approval Inbox (HITL Gate)",
    inboxDesc: "High-impact external actions (publishing, deploys, spend, Legal/Security Vetoes) pause here for your explicit sign-off.",
    inboxEmpty: "🎉 All clear! Nothing waiting for your approval.",
    allTasksTitle: "All Company Tasks",
    btnApprove: "✅ Approve / Done",
    btnReject: "❌ Request Revision",
    close: "✕ Close",
    tabs: { charter: "Charter", sop: "SOP", knowledge: "Senior Knowledge", lessons: "Lessons Learned", policy: "Policy (YAML)" },
    lessonHeading: "Log a Senior Post-Mortem lesson so this department remembers next time:",
    lessonTitlePh: "Lesson title (e.g., Always verify music license before editing)",
    lessonRulePh: "Concrete rule to apply on future runs...",
    lessonSave: "💾 Save to Department Memory",
    handoffTitle: "↪️ Hand Off to Another Department",
    handoffDeptLabel: "Select receiving department:",
    handoffTaskLabel: "Task title:",
    handoffSubmit: "Send Handoff Ticket",
    defaultModelLabel: "Default",
    models: [
      { v: "auto", l: "🤖 Auto (Optimal)" },
      { v: "deepseek-flash", l: "🐋 DeepSeek Flash (Code/Legal)" },
      { v: "deepseek-v4-pro", l: "🧠 DeepSeek V4 Pro (Deep)" },
      { v: "gemini-3.5-flash-lite", l: "⚡ Gemini 3.5 Lite (Fast)" }
    ],
    statusMap: {
      OPEN: "Open", IN_PROGRESS: "In Progress", BLOCKED: "Blocked",
      VETOED: "Vetoed", NEEDS_HUMAN_APPROVAL: "Needs Approval", DONE: "Done"
    }
  }
};

const t = (key) => I18N[LANG][key];
const deptLabel = (d) => (LANG === "en" ? (d.enShortName || d.enName) : d.viName);
const deptRole = (d) => (LANG === "en" ? (d.enShortRole || d.shortRole) : d.shortRole);

function applyTheme() {
  document.documentElement.setAttribute("data-theme", THEME);
  document.getElementById("theme-toggle").textContent = THEME === "dark" ? "☀️" : "🌙";
}

function applyStaticLabels() {
  document.documentElement.lang = LANG;
  document.getElementById("lang-vi").classList.toggle("active", LANG === "vi");
  document.getElementById("lang-en").classList.toggle("active", LANG === "en");

  document.getElementById("company-name").textContent = t("appTitle");
  document.getElementById("nav-floor").textContent = t("navFloor");
  document.getElementById("nav-chat").textContent = t("navChat");
  document.getElementById("nav-meeting").textContent = t("navMeeting");
  document.getElementById("nav-reports-text").textContent = t("navReports");
  document.getElementById("nav-inbox-text").textContent = t("navInbox");
  document.getElementById("reports-title").textContent = t("reportsTitle");
  document.getElementById("reports-desc").textContent = t("reportsDesc");
  document.getElementById("btn-exec-digest").textContent = t("btnExecDigest");
  document.getElementById("btn-ask-report").textContent = t("btnAskReport");
  document.getElementById("btn-exec-triage").textContent = t("btnExecTriage");
  document.getElementById("btn-autopilot").textContent = t("btnAutopilot");
  document.getElementById("lbl-show-drafts").textContent = t("lblShowDrafts");
  document.getElementById("map-title").textContent = t("mapTitle");
  document.getElementById("tab-interactions").textContent = t("tabInteractions");
  document.getElementById("tab-audit").textContent = t("tabAudit");
  document.getElementById("panel-room-interactions-title").textContent = t("roomInteractionsTitle");
  document.getElementById("panel-room-convers-title").textContent = t("roomConversTitle");
  document.getElementById("meeting-title").textContent = t("meetingTitle");
  document.getElementById("meeting-desc").textContent = t("meetingDesc");
  document.getElementById("meeting-topic").placeholder = t("meetingPlaceholder");
  document.getElementById("meeting-submit").textContent = t("meetingSubmit");
  document.getElementById("meeting-history-title").textContent = t("meetingHistoryTitle");
  document.getElementById("preset-all").textContent = t("presetAll");
  document.getElementById("preset-webapp").textContent = t("presetWebApp");
  document.getElementById("preset-social").textContent = t("presetSocial");
  document.getElementById("preset-clear").textContent = t("presetClear");
  document.getElementById("meeting-selected-count").textContent = t("selectedCount")(MEETING_SELECTED.size);
  if (OFFICE_MAP) OFFICE_MAP.setThemeAndLang(THEME === "dark", LANG);

  document.getElementById("hero-title").textContent = t("heroTitle");
  document.getElementById("hero-desc").textContent = t("heroDesc");
  document.getElementById("goal-input").placeholder = t("goalPlaceholder");
  document.getElementById("goal-submit").textContent = t("goalSubmit");

  document.getElementById("lbl-active-depts").textContent = t("lblActiveDepts");
  document.getElementById("lbl-open-tasks").textContent = t("lblOpenTasks");
  document.getElementById("lbl-hitl-tasks").textContent = t("lblHitlTasks");
  document.getElementById("lbl-budget").textContent = t("lblBudget");
  document.getElementById("dept-search").placeholder = t("searchPlaceholder");

  document.getElementById("rail-title").textContent = t("railTitle");
  document.getElementById("open-docs-btn").textContent = t("btnDocs");
  document.getElementById("clear-chat-btn").textContent = t("btnClear");
  document.getElementById("chat-input").placeholder = t("chatPlaceholder");
  document.getElementById("chat-send-btn").textContent = t("btnSend");
  document.getElementById("panel-tasks-title").textContent = t("panelTasks");
  document.getElementById("quick-task-title").placeholder = t("quickTaskPlaceholder");
  document.getElementById("quick-task-btn").textContent = t("btnAdd");

  document.getElementById("inbox-title").textContent = t("inboxTitle");
  document.getElementById("inbox-desc").textContent = t("inboxDesc");
  document.getElementById("all-tasks-title").textContent = t("allTasksTitle");

  document.getElementById("close-modal-btn").textContent = t("close");
  for (const [k, label] of Object.entries(t("tabs"))) {
    document.getElementById(`mtab-${k}`).textContent = label;
  }
  document.getElementById("lesson-form-heading").textContent = t("lessonHeading");
  document.getElementById("m-lesson-title").placeholder = t("lessonTitlePh");
  document.getElementById("m-lesson-rule").placeholder = t("lessonRulePh");
  document.getElementById("m-lesson-submit").textContent = t("lessonSave");

  document.getElementById("handoff-title").textContent = t("handoffTitle");
  document.getElementById("handoff-dept-label").textContent = t("handoffDeptLabel");
  document.getElementById("handoff-task-label").textContent = t("handoffTaskLabel");
  document.getElementById("handoff-submit-btn").textContent = t("handoffSubmit");

  const sel = document.getElementById("chat-model-select");
  const prevVal = sel.value || "auto";
  sel.innerHTML = t("models").map((m) => `<option value="${m.v}">${m.l}</option>`).join("");
  sel.value = prevVal;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add("hidden"), 2600);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderMarkdown(raw) {
  const blocks = String(raw).split(/```/);
  return blocks
    .map((block, idx) => {
      if (idx % 2 === 1) {
        const cleaned = block.replace(/^[a-zA-Z0-9_-]+\n/, "");
        return `<pre><code>${escapeHtml(cleaned.trim())}</code></pre>`;
      }
      const lines = escapeHtml(block).split(/\r?\n/);
      let out = "";
      let inList = false;
      for (const line of lines) {
        const fmt = line
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
        if (/^\s*[-*•]\s+/.test(line)) {
          if (!inList) { out += "<ul>"; inList = true; }
          out += `<li>${fmt.replace(/^\s*[-*•]\s+/, "")}</li>`;
        } else {
          if (inList) { out += "</ul>"; inList = false; }
          if (/^###\s+/.test(line)) out += `<h4>${fmt.replace(/^###\s+/, "")}</h4>`;
          else if (/^##\s+/.test(line)) out += `<h3>${fmt.replace(/^##\s+/, "")}</h3>`;
          else if (line.trim()) out += `<p>${fmt}</p>`;
        }
      }
      if (inList) out += "</ul>";
      return out;
    })
    .join("");
}

function switchView(viewName) {
  ACTIVE_VIEW = viewName;
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${viewName}`).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  if (viewName === "chat") loadChat(SELECTED_DEPT);
}

async function fetchState() {
  const res = await fetch("/api/state");
  STATE = await res.json();
  renderAll();
}

function renderAll() {
  if (!STATE) return;
  applyStaticLabels();
  document.getElementById("workspace-path").textContent = STATE.workspacePath;

  const aiEl = document.getElementById("ai-status");
  if (STATE.aiConnected) {
    aiEl.textContent = `${t("aiOnline")} • ${STATE.aiModel}`;
    aiEl.classList.remove("offline");
  } else {
    aiEl.textContent = t("aiOffline");
    aiEl.classList.add("offline");
  }

  const activeDepts = STATE.departments.filter((d) => d.enabled).length;
  const openTasks = STATE.tickets.filter((t) => t.status !== "DONE").length;
  const hitlTasks = STATE.tickets.filter((t) => t.status === "NEEDS_HUMAN_APPROVAL" || t.status === "VETOED").length;

  document.getElementById("floor-active-depts").textContent = `${activeDepts} / ${STATE.departments.length}`;
  document.getElementById("floor-open-tasks").textContent = String(openTasks);
  document.getElementById("floor-hitl-tasks").textContent = String(hitlTasks);
  document.getElementById("floor-budget").textContent = `$${STATE.company.allocated_cap_usd} / $${STATE.company.daily_budget_usd}`;

  const badge = document.getElementById("inbox-badge");
  badge.textContent = String(hitlTasks);
  badge.classList.toggle("hidden", hitlTasks === 0);

  const repCount = (STATE.reports || []).filter((r) => r.scope === "executive").length;
  const repBadge = document.getElementById("reports-badge");
  repBadge.textContent = String(repCount);
  repBadge.classList.toggle("hidden", repCount === 0);

  renderFloor();
  renderInteractionsFeed();
  renderLiveFeed();
  renderMeetingPicker();
  renderMeetingHistory();
  renderReportsVault();
  if (OFFICE_MAP) {
    OFFICE_MAP.setThemeAndLang(THEME === "dark", LANG);
    OFFICE_MAP.syncDepartments(STATE.departments);
    OFFICE_MAP.syncInteractions(STATE.interactions || []);
  }
  renderChatRail();
  renderChatHeaderAndTasks();
  renderInbox();
  if (ACTIVE_VIEW === "chat") renderMessages(SELECTED_DEPT);
}

function shortDept(id) {
  if (id === "ceo") return "👤 CEO";
  const d = (STATE?.departments || []).find((x) => x.id === id);
  return d ? `${d.icon} ${deptLabel(d)}` : id;
}

function renderInteractionsFeed() {
  const el = document.getElementById("interactions-feed");
  if (!el) return;
  const flows = STATE.interactions || [];
  if (!flows.length) {
    el.innerHTML = `<p class="muted">${t("interactionsEmpty")}</p>`;
    return;
  }
  el.innerHTML = "";
  for (const f of flows.slice(0, 14)) {
    const div = document.createElement("div");
    div.className = "flow-card";
    const badgeCls = f.status === "DONE" ? "state-idle" : (f.type === "veto" || f.type === "approval") ? "state-hitl" : "state-busy";
    const toText = f.type === "meeting" ? `🗣️ ${(f.participants || []).length} depts` : shortDept(f.to_dept);
    div.innerHTML = `
      <div class="flow-route">
        <span>${escapeHtml(shortDept(f.from_dept))} → ${escapeHtml(toText)}</span>
        <span class="state-badge ${badgeCls}">${t("statusMap")[f.status] || f.status}</span>
      </div>
      <div class="flow-title">${escapeHtml(f.title)}</div>
    `;
    div.onclick = () => {
      if (f.type === "meeting") { switchView("meeting"); return; }
      if (STATE.departments.some((d) => d.id === f.to_dept)) {
        SELECTED_DEPT = f.to_dept;
        switchView("chat");
        renderChatRail();
        renderChatHeaderAndTasks();
      }
    };
    el.appendChild(div);
  }
}

function renderMeetingHistory() {
  const el = document.getElementById("meeting-history-list");
  if (!el) return;
  const list = STATE.meetings || [];
  el.innerHTML = "";
  if (!list.length) {
    el.innerHTML = `<p class="muted">${t("feedEmpty")}</p>`;
    return;
  }
  for (const mt of list) {
    const div = document.createElement("div");
    div.className = "inbox-item";
    div.style.cursor = "pointer";
    div.innerHTML = `
      <div>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;">
          <span class="chip-mono">${mt.meeting_id}</span>
          <span class="state-badge state-busy">${(mt.participants || []).length} depts</span>
          <span class="muted">${(mt.created_at || "").slice(0, 16).replace("T", " ")}</span>
        </div>
        <strong>${escapeHtml(mt.topic)}</strong>
      </div>
      <button class="btn-outline">View</button>
    `;
    div.onclick = () => renderMeetingResult(mt);
    el.appendChild(div);
  }
}

function renderMeetingResult(data) {
  const outEl = document.getElementById("meeting-output");
  outEl.innerHTML = (data.turns || []).map((turn) => `
    <div class="turn-card">
      <div class="turn-head">
        <strong>${turn.icon} ${escapeHtml(turn.deptName)}</strong>
        <span class="chip-mono">${escapeHtml(turn.modelUsed || "")}</span>
      </div>
      <div class="msg-bubble" style="padding:0;border:none;box-shadow:none;background:transparent;">${renderMarkdown(turn.message)}</div>
    </div>
  `).join("") + `
    <div class="turn-card exec-summary">
      <div class="turn-head">
        <strong>${t("execWrap")}</strong>
        <button class="btn-small" id="btn-meeting-to-tasks">${t("meetingToTasks")}</button>
      </div>
      <div class="msg-bubble" style="padding:0;border:none;box-shadow:none;background:transparent;">${renderMarkdown(data.executiveSummary || "")}</div>
    </div>
  `;
  const btn = document.getElementById("btn-meeting-to-tasks");
  if (btn) {
    btn.onclick = async () => {
      btn.disabled = true;
      await fetch("/api/company-goal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: `${data.topic} — ${data.executiveSummary}`, lang: LANG })
      });
      showToast("✓ Tasks created from meeting!");
      fetchState();
    };
  }
}

function renderLiveFeed() {
  const el = document.getElementById("live-feed");
  if (!el) return;
  const items = STATE.audit || [];
  if (!items.length) {
    el.innerHTML = `<p class="muted">${t("feedEmpty")}</p>`;
    return;
  }
  el.innerHTML = items.slice(0, 14).map((a) => {
    const ts = (a.timestamp || "").slice(11, 19);
    const target = a.dept || a.to || a.ticket_id || "";
    const detail = a.modelUsed ? ` (${a.modelUsed})` : a.status ? ` → ${a.status}` : a.topic ? `: ${escapeHtml(a.topic)}` : "";
    return `<div class="feed-item"><span class="feed-time">[${ts}]</span> <strong>${escapeHtml(a.action || "event")}</strong> ${escapeHtml(target)}${detail}</div>`;
  }).join("");
}

function renderMeetingPicker() {
  const picker = document.getElementById("meeting-dept-picker");
  if (!picker) return;
  picker.innerHTML = "";
  for (const d of STATE.departments) {
    const label = document.createElement("label");
    label.className = "pick-chip";
    const checked = MEETING_SELECTED.has(d.id) ? "checked" : "";
    label.innerHTML = `<input type="checkbox" value="${d.id}" ${checked} /> <span>${d.icon} ${escapeHtml(deptLabel(d))}</span>`;
    label.querySelector("input").onchange = (e) => {
      if (e.target.checked) MEETING_SELECTED.add(d.id);
      else MEETING_SELECTED.delete(d.id);
      document.getElementById("meeting-selected-count").textContent = t("selectedCount")(MEETING_SELECTED.size);
    };
    picker.appendChild(label);
  }
  document.getElementById("meeting-selected-count").textContent = t("selectedCount")(MEETING_SELECTED.size);
}

function renderFloor() {
  const query = (document.getElementById("dept-search").value || "").trim().toLowerCase();
  const grid = document.getElementById("floor-grid");
  grid.innerHTML = "";
  const groups = [
    { key: "core", label: t("tierCore") },
    { key: "growth", label: t("tierGrowth") },
    { key: "governance", label: t("tierGov") }
  ];

  for (const g of groups) {
    const matches = STATE.departments.filter((x) => {
      if (x.tier !== g.key) return false;
      if (!query) return true;
      return `${x.id} ${x.viName} ${x.enShortName} ${x.shortRole} ${x.enShortRole}`.toLowerCase().includes(query);
    });
    if (!matches.length) continue;

    const h = document.createElement("div");
    h.className = "tier-heading";
    h.textContent = g.label;
    grid.appendChild(h);

    const wrap = document.createElement("div");
    wrap.className = "cards-grid";

    for (const d of matches) {
      let stateClass = "state-idle";
      let stateText = t("stateIdle");
      if (!d.enabled) { stateClass = "state-paused"; stateText = t("statePaused"); }
      else if (d.hitlCount > 0) { stateClass = "state-hitl"; stateText = t("stateHitl")(d.hitlCount); }
      else if (d.openCount > 0) { stateClass = "state-busy"; stateText = t("stateBusy")(d.openCount); }

      const card = document.createElement("div");
      card.className = `office-card ${!d.enabled ? "paused" : ""}`;
      card.innerHTML = `
        <div class="card-top">
          <div class="card-title-wrap">
            <span class="card-icon">${d.icon}</span>
            <div>
              <div class="card-name">${escapeHtml(deptLabel(d))}</div>
              <div class="card-role">${escapeHtml(deptRole(d))}</div>
            </div>
          </div>
          <span class="state-badge ${stateClass}">${stateText}</span>
        </div>
        <div class="card-activity">
          <span>${t("doingLabel")}</span>
          ${d.currentTask ? escapeHtml(d.currentTask) : t("idleActivity")}
        </div>
        <div class="card-footer">
          <span class="chip-mono">${d.defaultModel || "auto"}</span>
          <span class="card-cta">${t("enterChat")}</span>
        </div>
      `;
      card.onclick = () => {
        SELECTED_DEPT = d.id;
        switchView("chat");
        renderChatRail();
        renderChatHeaderAndTasks();
      };
      wrap.appendChild(card);
    }
    grid.appendChild(wrap);
  }
}

function renderChatRail() {
  const list = document.getElementById("chat-dept-list");
  list.innerHTML = "";
  for (const d of STATE.departments) {
    const dotClass = !d.enabled ? "gray" : d.hitlCount > 0 ? "amber" : d.openCount > 0 ? "blue" : "green";
    const btn = document.createElement("button");
    btn.className = `rail-item ${d.id === SELECTED_DEPT ? "active" : ""}`;
    btn.innerHTML = `
      <div class="rail-left">
        <span>${d.icon}</span>
        <span>${escapeHtml(deptLabel(d))}</span>
      </div>
      <span class="dot ${dotClass}"></span>
    `;
    btn.onclick = () => {
      SELECTED_DEPT = d.id;
      renderChatRail();
      renderChatHeaderAndTasks();
      loadChat(d.id);
    };
    list.appendChild(btn);
  }
}

function renderChatHeaderAndTasks() {
  const dept = STATE.departments.find((d) => d.id === SELECTED_DEPT) || STATE.departments[0];
  if (!dept) return;

  document.getElementById("chat-icon").textContent = dept.icon;
  document.getElementById("chat-dept-name").textContent = deptLabel(dept);
  document.getElementById("chat-dept-role").textContent = `${deptRole(dept)} • ${t("defaultModelLabel")}: ${dept.defaultModel || "Auto"}`;
  document.getElementById("chat-dept-toggle").checked = dept.enabled;
  document.getElementById("chat-dept-toggle-text").textContent = dept.enabled ? t("deptOpen") : t("deptPaused");

  const qp = document.getElementById("quick-prompts");
  qp.innerHTML = "";
  const prompts = LANG === "en" ? (dept.enQuickPrompts || dept.quickPrompts || []) : (dept.quickPrompts || []);
  for (const p of prompts) {
    const chip = document.createElement("button");
    chip.className = "prompt-chip";
    chip.type = "button";
    chip.textContent = p;
    chip.onclick = () => sendChatMessage(p);
    qp.appendChild(chip);
  }

  const list = document.getElementById("dept-task-list");
  list.innerHTML = "";
  const tasks = STATE.tickets.filter((tk) => tk.to_dept === dept.id);
  if (!tasks.length) {
    list.innerHTML = `<p class="muted">${t("noDeptTasks")}</p>`;
    return;
  }
  for (const tk of tasks) {
    const card = document.createElement("div");
    card.className = "task-card";
    const stClass = tk.status === "DONE" ? "state-idle" : (tk.status === "NEEDS_HUMAN_APPROVAL" || tk.status === "VETOED") ? "state-hitl" : "state-busy";
    card.innerHTML = `
      <div class="task-card-top">
        <span class="chip-mono">${tk.ticket_id} • ${tk.priority || "P1"}</span>
        <span class="state-badge ${stClass}">${t("statusMap")[tk.status] || tk.status}</span>
      </div>
      <div class="task-title">${escapeHtml(tk.title)}</div>
      <div class="task-btns">
        ${tk.status !== "DONE" ? `<button class="mini-btn" style="border-color:var(--primary);color:var(--primary);font-weight:600;" data-exec="${tk.ticket_id}">${t("btnExecuteReport")}</button>` : ""}
        ${tk.status !== "DONE" ? `<button class="mini-btn" data-status-id="${tk.ticket_id}" data-next="DONE">${t("btnMarkDone")}</button>` : ""}
        <button class="mini-btn" data-handoff="${escapeHtml(tk.title)}">${t("btnHandoff")}</button>
        <button class="mini-btn" data-copy="${escapeHtml(tk.title)}">${t("btnCopyAgy")}</button>
      </div>
    `;
    list.appendChild(card);
  }
  list.querySelectorAll("[data-exec]").forEach((b) => (b.onclick = () => executeTicketAndReport(b.dataset.exec, b)));
  list.querySelectorAll("[data-status-id]").forEach((b) => (b.onclick = () => updateTicketStatus(b.dataset.statusId, b.dataset.next)));
  list.querySelectorAll("[data-handoff]").forEach((b) => (b.onclick = () => openHandoffModal(b.dataset.handoff, "")));
  list.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = () => copyAntigravityPrompt(dept.id, b.dataset.copy)));

  // Room-specific Inbound / Outbound Interactions
  const rInt = document.getElementById("dept-interactions-list");
  if (rInt) {
    const related = (STATE.interactions || []).filter(
      (f) => f.from_dept === dept.id || f.to_dept === dept.id || (f.participants || []).includes(dept.id)
    );
    if (!related.length) {
      rInt.innerHTML = `<p class="muted">${t("noRoomInteractions")}</p>`;
    } else {
      rInt.innerHTML = related.slice(0, 6).map((f) => {
        const dir = f.from_dept === dept.id ? `→ ${shortDept(f.to_dept)}` : `← ${shortDept(f.from_dept)}`;
        return `<div class="flow-card"><div class="flow-route"><span>${escapeHtml(dir)}</span><span class="chip-mono">${f.id}</span></div><div class="flow-title">${escapeHtml(f.title)}</div></div>`;
      }).join("");
    }
  }

  // Migrated Antigravity Conversations owned/supported by this room
  const rConv = document.getElementById("dept-convers-list");
  if (rConv) {
    const mine = (STATE.linkedConversations || []).filter(
      (c) => c.owner_dept === dept.id || (c.support_depts || []).includes(dept.id)
    );
    if (!mine.length) {
      rConv.innerHTML = `<p class="muted">${t("noRoomConvers")}</p>`;
    } else {
      rConv.innerHTML = mine.map((c) => {
        const roleBadge = c.owner_dept === dept.id ? "OWNER" : "SUPPORT";
        return `<div class="flow-card"><div class="flow-route"><span>📌 ${escapeHtml(c.title)}</span><span class="chip-mono">${roleBadge}</span></div><div class="flow-title">${escapeHtml(c.summary.slice(0, 120))}…</div></div>`;
      }).join("");
    }
  }
}

async function loadChat(deptId) {
  const res = await fetch(`/api/chat/${encodeURIComponent(deptId)}`);
  const data = await res.json();
  CHAT_CACHE[deptId] = data.messages || [];
  renderMessages(deptId);
}

function renderMessages(deptId) {
  const container = document.getElementById("chat-messages");
  const dept = STATE.departments.find((d) => d.id === deptId);
  const msgs = CHAT_CACHE[deptId] || [];
  container.innerHTML = "";

  if (!msgs.length && dept) {
    container.innerHTML = `
      <div class="welcome-box">
        <div style="font-size:34px;">${dept.icon}</div>
        <h3>${escapeHtml(t("welcomeTitle")(deptLabel(dept)))}</h3>
        <p>${escapeHtml(t("welcomeDesc")(deptRole(dept)))}</p>
      </div>
    `;
    return;
  }

  for (const m of msgs) {
    const row = document.createElement("div");
    row.className = `msg-row ${m.role}`;
    const bodyHtml = m.role === "assistant" ? renderMarkdown(m.text) : escapeHtml(m.text);
    row.innerHTML = `<div class="msg-bubble">${bodyHtml}</div>`;

    if (m.role === "assistant") {
      const actions = document.createElement("div");
      actions.className = "msg-actions";
      if (m.modelUsed && m.modelUsed !== "offline") {
        const tag = document.createElement("span");
        tag.className = "chip-mono";
        tag.textContent = m.modelUsed;
        actions.appendChild(tag);
      }
      const firstLine = m.text.replace(/[*#`]/g, "").split("\n").find((l) => l.trim().length > 6) || "Task from chat";
      const btnTask = document.createElement("button");
      btnTask.className = "mini-btn";
      btnTask.textContent = t("btnSaveTask");
      btnTask.onclick = () => createQuickTask(deptId, firstLine.slice(0, 100));

      const btnHandoff = document.createElement("button");
      btnHandoff.className = "mini-btn";
      btnHandoff.textContent = t("btnHandoff");
      btnHandoff.onclick = () => openHandoffModal(firstLine.slice(0, 100), m.text.slice(0, 400));

      const btnCopy = document.createElement("button");
      btnCopy.className = "mini-btn";
      btnCopy.textContent = t("btnCopyAgy");
      btnCopy.onclick = () => copyAntigravityPrompt(deptId, m.text.slice(0, 240));

      actions.append(btnTask, btnHandoff, btnCopy);
      row.appendChild(actions);
    }
    container.appendChild(row);
  }
  container.scrollTop = container.scrollHeight;
}

function openHandoffModal(title, desc) {
  const sel = document.getElementById("handoff-target-dept");
  sel.innerHTML = STATE.departments
    .filter((d) => d.id !== SELECTED_DEPT)
    .map((d) => `<option value="${d.id}">${d.icon} ${escapeHtml(deptLabel(d))}</option>`)
    .join("");
  document.getElementById("handoff-task-title").value = title;
  document.getElementById("handoff-task-desc").value = desc;
  document.getElementById("handoff-modal").classList.remove("hidden");
}

async function sendChatMessage(text) {
  const deptId = SELECTED_DEPT;
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send-btn");
  if (!text.trim()) return;

  CHAT_CACHE[deptId] = CHAT_CACHE[deptId] || [];
  CHAT_CACHE[deptId].push({ role: "user", text });
  CHAT_CACHE[deptId].push({ role: "assistant", text: t("thinking") });
  renderMessages(deptId);

  input.value = "";
  input.style.height = "auto";
  sendBtn.disabled = true;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deptId,
        message: text,
        lang: LANG,
        model: document.getElementById("chat-model-select")?.value || "auto"
      })
    });
    const data = await res.json();
    CHAT_CACHE[deptId] = data.messages || CHAT_CACHE[deptId];
    renderMessages(deptId);
  } catch {
    showToast("Connection error");
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

function renderInbox() {
  const inboxEl = document.getElementById("inbox-list");
  const allEl = document.getElementById("all-tasks-list");
  inboxEl.innerHTML = "";
  allEl.innerHTML = "";

  const nameOf = (id) => {
    const d = STATE.departments.find((x) => x.id === id);
    return d ? `${d.icon} ${deptLabel(d)}` : id;
  };
  const urgent = STATE.tickets.filter((tk) => tk.status === "NEEDS_HUMAN_APPROVAL" || tk.status === "VETOED");

  if (!urgent.length) {
    inboxEl.innerHTML = `<div class="inbox-item"><span>${t("inboxEmpty")}</span></div>`;
  } else {
    for (const tk of urgent) inboxEl.appendChild(buildInboxCard(tk, nameOf(tk.to_dept), true));
  }
  for (const tk of STATE.tickets) allEl.appendChild(buildInboxCard(tk, nameOf(tk.to_dept), false));
}

function buildInboxCard(tk, targetName, isUrgent) {
  const div = document.createElement("div");
  div.className = `inbox-item ${isUrgent ? "urgent" : ""}`;
  div.innerHTML = `
    <div>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;flex-wrap:wrap;">
        <span class="chip-mono">${tk.ticket_id}</span>
        <strong>${escapeHtml(targetName)}</strong>
        <span class="state-badge ${tk.status === "DONE" ? "state-idle" : isUrgent ? "state-hitl" : "state-busy"}">${t("statusMap")[tk.status] || tk.status}</span>
      </div>
      <div style="font-size:14px;font-weight:600;">${escapeHtml(tk.title)}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      ${tk.status !== "DONE" ? `<button class="btn-outline" data-exec-inbox="${tk.ticket_id}">${t("btnExecuteReport")}</button>` : ""}
      ${tk.status !== "DONE" ? `<button class="btn-approve">${t("btnApprove")}</button>` : ""}
      ${tk.status !== "VETOED" && tk.status !== "DONE" ? `<button class="btn-reject">${t("btnReject")}</button>` : ""}
    </div>
  `;
  const btnExec = div.querySelector("[data-exec-inbox]");
  if (btnExec) btnExec.onclick = () => executeTicketAndReport(tk.ticket_id, btnExec);
  const btnApp = div.querySelector(".btn-approve");
  if (btnApp) btnApp.onclick = () => updateTicketStatus(tk.ticket_id, "DONE");
  const btnRej = div.querySelector(".btn-reject");
  if (btnRej) btnRej.onclick = () => updateTicketStatus(tk.ticket_id, "VETOED");
  return div;
}

let SELECTED_REPORT = null;

function renderReportsVault() {
  const listEl = document.getElementById("reports-list");
  const titleEl = document.getElementById("report-reader-title");
  const pathEl = document.getElementById("report-reader-path");
  const bodyEl = document.getElementById("report-reader-body");
  if (!listEl) return;

  const showDrafts = document.getElementById("toggle-dept-drafts")?.checked || false;
  const reports = (STATE.reports || []).filter((r) => showDrafts || r.scope === "executive");
  listEl.innerHTML = "";
  if (!reports.length) {
    listEl.innerHTML = `<div class="report-item">${t("noReportsYet")}</div>`;
    titleEl.textContent = t("selectReportHint");
    bodyEl.innerHTML = "";
    return;
  }

  if (!SELECTED_REPORT || !reports.some((r) => r.filename === SELECTED_REPORT)) {
    SELECTED_REPORT = reports[0].filename;
  }

  for (const r of reports) {
    const btn = document.createElement("button");
    btn.className = `report-item ${r.filename === SELECTED_REPORT ? "active" : ""}`;
    btn.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:4px;">
        <span class="chip-mono">${escapeHtml(r.ticketId || "EXEC")}</span>
        <span class="muted">${(r.updated_at || "").slice(0, 16).replace("T", " ")}</span>
      </div>
      <div style="font-weight:700;font-size:13px;margin-bottom:3px;">${escapeHtml(r.title)}</div>
      <div class="muted">${escapeHtml(r.author)}</div>
    `;
    btn.onclick = () => {
      SELECTED_REPORT = r.filename;
      renderReportsVault();
    };
    listEl.appendChild(btn);
  }

  const active = reports.find((r) => r.filename === SELECTED_REPORT) || reports[0];
  titleEl.textContent = active.title;
  pathEl.textContent = `D:\\AICompany\\${active.relPath.replace(/\//g, "\\")}`;
  bodyEl.innerHTML = renderMarkdown(active.content);

  const askBtn = document.getElementById("btn-ask-report");
  if (askBtn) {
    askBtn.onclick = () => {
      const m = (active.author || "").match(/\(([0-9]{2}-[a-z-]+)\)/);
      const targetDept = m ? m[1] : "01-exec";
      SELECTED_DEPT = targetDept;
      switchView("chat");
      renderChatRail();
      renderChatHeaderAndTasks();
      const ci = document.getElementById("chat-input");
      ci.value = LANG === "en"
        ? `Regarding report "${active.title}" (${active.ticketId || active.filename}), please explain in detail: `
        : `Về báo cáo "${active.title}" (${active.ticketId || active.filename}), hãy giải thích chi tiết giúp tôi phần: `;
      ci.focus();
    };
  }
}

document.getElementById("btn-autopilot").onclick = async () => {
  const btn = document.getElementById("btn-autopilot");
  btn.disabled = true;
  btn.textContent = t("autopilotRunning");
  showToast(t("autopilotRunning"));
  try {
    const res = await fetch("/api/exec/autopilot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: LANG })
    });
    const data = await res.json();
    showToast(`✓ ${data.count || 0} tasks completed — opening Executive message!`);
    await fetchState();
    SELECTED_DEPT = "01-exec";
    switchView("chat");
    renderChatRail();
    renderChatHeaderAndTasks();
    await loadChat("01-exec");
  } finally {
    btn.disabled = false;
    btn.textContent = t("btnAutopilot");
  }
};

document.getElementById("btn-exec-triage").onclick = async () => {
  const res = await fetch("/api/exec/auto-triage", { method: "POST" });
  const data = await res.json();
  showToast(
    LANG === "en"
      ? `Executive approved ${data.autoApproved} minor items (${data.keptForCeo} major kept for CEO)`
      : `Giám đốc đã duyệt ${data.autoApproved} việc nhỏ (giữ lại ${data.keptForCeo} việc lớn cho Sếp)`
  );
  fetchState();
};

async function executeTicketAndReport(ticket_id, btnEl) {
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = t("executingReport"); }
  showToast(t("executingReport"));
  try {
    const res = await fetch("/api/tickets/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket_id, lang: LANG })
    });
    const data = await res.json();
    if (data.report?.filename) {
      SELECTED_REPORT = data.report.filename;
      showToast(`📁 Report ready: ${data.report.filename}`);
      await fetchState();
      switchView("reports");
    }
  } finally {
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = t("btnExecuteReport"); }
  }
}

document.getElementById("toggle-dept-drafts").onchange = renderReportsVault;

document.getElementById("btn-exec-digest").onclick = async () => {
  const btn = document.getElementById("btn-exec-digest");
  btn.disabled = true;
  btn.textContent = t("execDigestRunning");
  try {
    const res = await fetch("/api/reports/executive-digest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: LANG })
    });
    const data = await res.json();
    if (data.filename) {
      SELECTED_REPORT = data.filename;
      showToast("📑 Executive Report generated!");
      await fetchState();
    }
  } finally {
    btn.disabled = false;
    btn.textContent = t("btnExecDigest");
  }
};

async function createQuickTask(to_dept, title, from_dept = "ceo", description = "", priority = "P1") {
  await fetch("/api/tickets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to_dept, from_dept, title, description, priority })
  });
  showToast("✓ Saved");
  fetchState();
}

async function updateTicketStatus(ticket_id, status) {
  await fetch("/api/tickets/update", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticket_id, status })
  });
  showToast(`${ticket_id} → ${t("statusMap")[status] || status}`);
  fetchState();
}

async function copyAntigravityPrompt(deptId, text) {
  const alias = "@" + deptId.replace(/^\d+-/, "");
  const cmd = `${alias} task ${text}`;
  try { await navigator.clipboard.writeText(cmd); showToast("📋 Copied!"); }
  catch { showToast(cmd); }
}

function renderModalDoc() {
  const dept = STATE.departments.find((d) => d.id === SELECTED_DEPT);
  if (!dept) return;
  document.getElementById("modal-title").textContent = `${dept.icon} ${deptLabel(dept)}`;
  document.getElementById("modal-doc-content").textContent = dept.docs[ACTIVE_DOC_TAB] || "";
  document.getElementById("modal-lesson-form").classList.toggle("hidden", ACTIVE_DOC_TAB !== "lessons");
}

// Event Listeners
document.querySelectorAll(".nav-btn").forEach((b) => (b.onclick = () => switchView(b.dataset.view)));
document.querySelectorAll(".seg-btn").forEach((b) => {
  b.onclick = () => {
    LANG = b.dataset.lang;
    localStorage.setItem("ai_company_lang", LANG);
    renderAll();
  };
});
document.getElementById("theme-toggle").onclick = () => {
  THEME = THEME === "dark" ? "light" : "dark";
  localStorage.setItem("ai_company_theme", THEME);
  applyTheme();
  if (OFFICE_MAP) OFFICE_MAP.setThemeAndLang(THEME === "dark", LANG);
};

document.getElementById("tab-interactions").onclick = () => {
  document.getElementById("tab-interactions").classList.add("active");
  document.getElementById("tab-audit").classList.remove("active");
  document.getElementById("interactions-feed").classList.remove("hidden");
  document.getElementById("live-feed").classList.add("hidden");
};
document.getElementById("tab-audit").onclick = () => {
  document.getElementById("tab-audit").classList.add("active");
  document.getElementById("tab-interactions").classList.remove("active");
  document.getElementById("live-feed").classList.remove("hidden");
  document.getElementById("interactions-feed").classList.add("hidden");
};

document.getElementById("preset-all").onclick = () => {
  MEETING_SELECTED = new Set((STATE?.departments || []).map((d) => d.id));
  renderMeetingPicker();
};
document.getElementById("preset-webapp").onclick = () => {
  MEETING_SELECTED = new Set(["02-product", "05-design", "03-eng", "04-qa-sec", "08-legal", "12-it-ops"]);
  renderMeetingPicker();
};
document.getElementById("preset-social").onclick = () => {
  MEETING_SELECTED = new Set(["06-mkt", "13-media-qa-growth", "05-design", "08-legal", "11-data", "09-finance"]);
  renderMeetingPicker();
};
document.getElementById("preset-clear").onclick = () => {
  MEETING_SELECTED = new Set();
  renderMeetingPicker();
};

document.getElementById("meeting-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const topicInput = document.getElementById("meeting-topic");
  const btn = document.getElementById("meeting-submit");
  const outEl = document.getElementById("meeting-output");
  const topic = topicInput.value.trim();
  const deptIds = Array.from(MEETING_SELECTED);
  if (!topic || !deptIds.length) return;

  btn.disabled = true;
  btn.textContent = t("meetingRunning");
  if (OFFICE_MAP) OFFICE_MAP.setMeetingParticipants(deptIds);
  outEl.innerHTML = `<div class="turn-card">${t("meetingRunning")} (${deptIds.length} depts)</div>`;

  try {
    const res = await fetch("/api/meeting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, deptIds, lang: LANG })
    });
    const data = await res.json();
    renderMeetingResult(data);
    fetchState();
  } finally {
    btn.disabled = false;
    btn.textContent = t("meetingSubmit");
    setTimeout(() => { if (OFFICE_MAP) OFFICE_MAP.setMeetingParticipants([]); }, 7000);
  }
});

// Initialize 2D Office Canvas
const canvasEl = document.getElementById("office-canvas");
if (canvasEl && window.VirtualOfficeCanvas) {
  OFFICE_MAP = new window.VirtualOfficeCanvas(canvasEl, (deptId) => {
    SELECTED_DEPT = deptId;
    switchView("chat");
    renderChatRail();
    renderChatHeaderAndTasks();
  });
}
document.getElementById("dept-search").addEventListener("input", renderFloor);

document.getElementById("goal-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("goal-input");
  const btn = document.getElementById("goal-submit");
  const goal = input.value.trim();
  if (!goal) return;
  btn.disabled = true;
  btn.textContent = t("goalSplitting");
  try {
    const res = await fetch("/api/company-goal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal, lang: LANG })
    });
    const data = await res.json();
    input.value = "";
    showToast(`✓ +${data.created?.length || 0} tasks`);
    await fetchState();
  } finally {
    btn.disabled = false;
    btn.textContent = t("goalSubmit");
  }
});

const chatInput = document.getElementById("chat-input");
chatInput.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + "px";
});
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendChatMessage(chatInput.value);
  }
});
document.getElementById("chat-form").addEventListener("submit", (e) => {
  e.preventDefault();
  sendChatMessage(chatInput.value);
});

document.getElementById("quick-task-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("quick-task-title");
  const prio = document.getElementById("quick-task-priority")?.value || "P1";
  if (!input.value.trim()) return;
  await createQuickTask(SELECTED_DEPT, input.value.trim(), "ceo", "", prio);
  input.value = "";
});

document.getElementById("chat-dept-toggle").addEventListener("change", async (e) => {
  await fetch("/api/departments/toggle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: SELECTED_DEPT, enabled: e.target.checked })
  });
  fetchState();
});

document.getElementById("clear-chat-btn").onclick = async () => {
  await fetch("/api/chat/clear", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deptId: SELECTED_DEPT })
  });
  CHAT_CACHE[SELECTED_DEPT] = [];
  renderMessages(SELECTED_DEPT);
};

document.getElementById("open-docs-btn").onclick = () => {
  document.getElementById("docs-modal").classList.remove("hidden");
  renderModalDoc();
};
document.getElementById("close-modal-btn").onclick = () => document.getElementById("docs-modal").classList.add("hidden");
document.getElementById("close-handoff-btn").onclick = () => document.getElementById("handoff-modal").classList.add("hidden");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.getElementById("docs-modal").classList.add("hidden");
    document.getElementById("handoff-modal").classList.add("hidden");
  }
});

document.getElementById("modal-tabs").addEventListener("click", (e) => {
  if (!e.target.matches(".mtab")) return;
  document.querySelectorAll(".mtab").forEach((b) => b.classList.remove("active"));
  e.target.classList.add("active");
  ACTIVE_DOC_TAB = e.target.dataset.doc;
  renderModalDoc();
});

document.getElementById("modal-lesson-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch("/api/learn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      dept: SELECTED_DEPT,
      title: document.getElementById("m-lesson-title").value.trim(),
      prevention_rule: document.getElementById("m-lesson-rule").value.trim()
    })
  });
  e.target.reset();
  showToast("💾 Saved");
  await fetchState();
  renderModalDoc();
});

document.getElementById("handoff-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  await createQuickTask(
    document.getElementById("handoff-target-dept").value,
    document.getElementById("handoff-task-title").value.trim(),
    SELECTED_DEPT,
    document.getElementById("handoff-task-desc").value.trim()
  );
  document.getElementById("handoff-modal").classList.add("hidden");
});

// Draggable Column Resizers (persisted in localStorage, double-click to reset)
function initResizer(handleId, cssVar, storageKey, defaultPx, minPx, maxPx, invert = false) {
  const handle = document.getElementById(handleId);
  if (!handle) return;
  const saved = Number(localStorage.getItem(storageKey));
  const initial = saved >= minPx && saved <= maxPx ? saved : defaultPx;
  document.documentElement.style.setProperty(cssVar, `${initial}px`);

  handle.addEventListener("dblclick", () => {
    document.documentElement.style.setProperty(cssVar, `${defaultPx}px`);
    localStorage.setItem(storageKey, String(defaultPx));
  });

  handle.addEventListener("mousedown", (e) => {
    e.preventDefault();
    handle.classList.add("dragging");
    const startX = e.clientX;
    const startW = parseInt(getComputedStyle(document.documentElement).getPropertyValue(cssVar), 10) || defaultPx;

    const onMove = (ev) => {
      const delta = invert ? (startX - ev.clientX) : (ev.clientX - startX);
      const next = Math.max(minPx, Math.min(maxPx, startW + delta));
      document.documentElement.style.setProperty(cssVar, `${next}px`);
      localStorage.setItem(storageKey, String(next));
    };
    const onUp = () => {
      handle.classList.remove("dragging");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  });
}

initResizer("resize-left", "--col-left", "ai_company_col_left", 220, 150, 360, false);
initResizer("resize-right", "--col-right", "ai_company_col_right", 290, 210, 460, true);
initResizer("resize-reports", "--col-reports", "ai_company_col_reports", 310, 200, 500, false);

applyTheme();
applyStaticLabels();
fetchState();
