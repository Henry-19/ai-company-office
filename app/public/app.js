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
    navInbox: "✅ Cần bạn duyệt",
    mapTitle: "🗺️ Bản đồ Văn phòng 2D (Bấm vào nhân vật để trò chuyện ngay)",
    feedTitle: "⚡ Hoạt động trực tiếp",
    feedEmpty: "Chưa có hoạt động mới.",
    meetingTitle: "🗣️ Phòng Họp Liên Phòng Ban (Roundtable)",
    meetingDesc: "Chọn tối đa 4 phòng ban tham gia và nhập chủ đề — từng Trưởng phòng sẽ phát biểu ngắn gọn theo chuyên môn rồi Ban Giám đốc chốt phương án hành động.",
    meetingPlaceholder: "Ví dụ: Đánh giá ý tưởng làm web app học tiếng Anh + kênh YouTube kéo traffic...",
    meetingSubmit: "🗣️ Bắt đầu họp",
    meetingRunning: "⏳ Các trưởng phòng đang thảo luận...",
    execWrap: "🧭 Chốt của Ban Giám đốc",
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
    railTitle: "12 Phòng ban",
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
    navInbox: "✅ Needs Approval",
    mapTitle: "🗺️ Interactive 2D Office Floor (Click any avatar to chat)",
    feedTitle: "⚡ Live Activity Feed",
    feedEmpty: "No recent activity yet.",
    meetingTitle: "🗣️ Cross-Department Meeting Room (Roundtable)",
    meetingDesc: "Select up to 4 departments and enter a topic — each Senior Head weighs in from their perspective, then the Executive Board locks a 3-bullet action plan.",
    meetingPlaceholder: "e.g., Evaluate launching a vocabulary web app + YouTube growth channel...",
    meetingSubmit: "🗣️ Start Meeting",
    meetingRunning: "⏳ Department heads are discussing...",
    execWrap: "🧭 Executive Board Wrap-Up",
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
    railTitle: "12 Departments",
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
  document.getElementById("nav-inbox-text").textContent = t("navInbox");
  document.getElementById("map-title").textContent = t("mapTitle");
  document.getElementById("feed-title").textContent = t("feedTitle");
  document.getElementById("meeting-title").textContent = t("meetingTitle");
  document.getElementById("meeting-desc").textContent = t("meetingDesc");
  document.getElementById("meeting-topic").placeholder = t("meetingPlaceholder");
  document.getElementById("meeting-submit").textContent = t("meetingSubmit");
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

  renderFloor();
  renderLiveFeed();
  renderMeetingPicker();
  if (OFFICE_MAP) {
    OFFICE_MAP.setThemeAndLang(THEME === "dark", LANG);
    OFFICE_MAP.syncDepartments(STATE.departments);
  }
  renderChatRail();
  renderChatHeaderAndTasks();
  renderInbox();
  if (ACTIVE_VIEW === "chat") renderMessages(SELECTED_DEPT);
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
  for (const d of STATE.departments.filter((x) => x.id !== "01-exec")) {
    const label = document.createElement("label");
    label.className = "pick-chip";
    const checked = MEETING_SELECTED.has(d.id) ? "checked" : "";
    label.innerHTML = `<input type="checkbox" value="${d.id}" ${checked} /> <span>${d.icon} ${escapeHtml(deptLabel(d))}</span>`;
    label.querySelector("input").onchange = (e) => {
      if (e.target.checked) {
        if (MEETING_SELECTED.size >= 4) { e.target.checked = false; showToast("Max 4 departments per meeting"); return; }
        MEETING_SELECTED.add(d.id);
      } else {
        MEETING_SELECTED.delete(d.id);
      }
    };
    picker.appendChild(label);
  }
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
        <span class="chip-mono">${tk.ticket_id}</span>
        <span class="state-badge ${stClass}">${t("statusMap")[tk.status] || tk.status}</span>
      </div>
      <div class="task-title">${escapeHtml(tk.title)}</div>
      <div class="task-btns">
        ${tk.status !== "DONE" ? `<button class="mini-btn" data-done="${tk.ticket_id}">${t("btnMarkDone")}</button>` : ""}
        <button class="mini-btn" data-copy="${escapeHtml(tk.title)}">${t("btnCopyAgy")}</button>
      </div>
    `;
    list.appendChild(card);
  }
  list.querySelectorAll("[data-done]").forEach((b) => (b.onclick = () => updateTicketStatus(b.dataset.done, "DONE")));
  list.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = () => copyAntigravityPrompt(dept.id, b.dataset.copy)));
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
    <div style="display:flex;gap:8px;">
      ${tk.status !== "DONE" ? `<button class="btn-approve">${t("btnApprove")}</button>` : ""}
      ${tk.status !== "VETOED" && tk.status !== "DONE" ? `<button class="btn-reject">${t("btnReject")}</button>` : ""}
    </div>
  `;
  const btnApp = div.querySelector(".btn-approve");
  if (btnApp) btnApp.onclick = () => updateTicketStatus(tk.ticket_id, "DONE");
  const btnRej = div.querySelector(".btn-reject");
  if (btnRej) btnRej.onclick = () => updateTicketStatus(tk.ticket_id, "VETOED");
  return div;
}

async function createQuickTask(to_dept, title, from_dept = "ceo", description = "") {
  await fetch("/api/tickets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to_dept, from_dept, title, description })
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
  outEl.innerHTML = `<div class="turn-card">${t("meetingRunning")}</div>`;

  try {
    const res = await fetch("/api/meeting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, deptIds, lang: LANG })
    });
    const data = await res.json();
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
        <div class="turn-head"><strong>${t("execWrap")}</strong></div>
        <div class="msg-bubble" style="padding:0;border:none;box-shadow:none;background:transparent;">${renderMarkdown(data.executiveSummary || "")}</div>
      </div>
    `;
    fetchState();
  } finally {
    btn.disabled = false;
    btn.textContent = t("meetingSubmit");
    setTimeout(() => { if (OFFICE_MAP) OFFICE_MAP.setMeetingParticipants([]); }, 6000);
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
  if (!input.value.trim()) return;
  await createQuickTask(SELECTED_DEPT, input.value.trim());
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

applyTheme();
applyStaticLabels();
fetchState();
