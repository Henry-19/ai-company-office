/**
 * 60fps Interactive 2D Top-Down Virtual Office Canvas
 * Inspired by Star-Office-UI & Pixel-Agents — zero external dependencies.
 * Features: 12 animated department avatars, work desks, center meeting table,
 * coffee lounge, CEO alert beacon, overhead speech bubbles, and click-to-chat.
 */
(function () {
  const W = 960;
  const H = 500;

  // Fixed workstation coordinates for all 12 departments
  const DESKS = {
    "01-exec":    { x: 140, y: 110, color: "#2563eb" },
    "02-product": { x: 270, y: 110, color: "#3b82f6" },
    "03-eng":     { x: 140, y: 210, color: "#1d4ed8" },
    "04-qa-sec":  { x: 270, y: 210, color: "#ef4444" },
    "05-design":  { x: 690, y: 110, color: "#ec4899" },
    "06-mkt":     { x: 820, y: 110, color: "#f97316" },
    "07-sales":   { x: 820, y: 210, color: "#eab308" },
    "13-media-qa-growth": { x: 690, y: 210, color: "#e11d48" },
    "08-legal":   { x: 140, y: 385, color: "#8b5cf6" },
    "09-finance": { x: 270, y: 385, color: "#10b981" },
    "10-hr-km":   { x: 400, y: 385, color: "#06b6d4" },
    "11-data":    { x: 530, y: 385, color: "#6366f1" },
    "12-it-ops":  { x: 660, y: 385, color: "#14b8a6" }
  };

  // 13 seats around the central Meeting Room table (supports All-Hands!)
  const MEETING_SEATS = [
    { x: 405, y: 182 }, { x: 442, y: 176 }, { x: 480, y: 174 }, { x: 518, y: 176 }, { x: 555, y: 182 },
    { x: 565, y: 220 }, { x: 555, y: 258 },
    { x: 518, y: 266 }, { x: 480, y: 268 }, { x: 442, y: 266 }, { x: 405, y: 258 },
    { x: 395, y: 220 }, { x: 480, y: 220 }
  ];

  const LOUNGE_SPOTS = [
    { x: 755, y: 365 },
    { x: 815, y: 365 },
    { x: 875, y: 365 },
    { x: 785, y: 425 },
    { x: 855, y: 425 },
    { x: 720, y: 425 }
  ];

  const ALERT_SPOTS = [
    { x: 455, y: 88 },
    { x: 505, y: 88 },
    { x: 555, y: 88 }
  ];

  class VirtualOfficeCanvas {
    constructor(canvas, onSelectDept) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onSelectDept = onSelectDept;
      this.agents = new Map();
      this.interactions = [];
      this.meetingDeptIds = [];
      this.hoveredId = null;
      this.lang = "vi";
      this.dark = false;
      this.t = 0;

      this.canvas.width = W;
      this.canvas.height = H;
      this.bindEvents();
      this.loop();
    }

    setThemeAndLang(dark, lang) {
      this.dark = dark;
      this.lang = lang;
    }

    setMeetingParticipants(deptIds) {
      this.meetingDeptIds = Array.isArray(deptIds) ? deptIds : [];
      this.recomputeTargets();
    }

    syncInteractions(interactions) {
      this.interactions = Array.isArray(interactions) ? interactions : [];
    }

    syncDepartments(depts) {
      for (const d of depts) {
        const desk = DESKS[d.id] || { x: 480, y: 240, color: "#3b82f6" };
        if (!this.agents.has(d.id)) {
          this.agents.set(d.id, {
            ...d,
            x: desk.x,
            y: desk.y + 18,
            tx: desk.x,
            ty: desk.y + 18,
            color: desk.color,
            state: "idle"
          });
        } else {
          Object.assign(this.agents.get(d.id), d, { color: desk.color });
        }
      }
      this.recomputeTargets();
    }

    recomputeTargets() {
      let loungeIdx = 0;
      let alertIdx = 0;
      let meetIdx = 0;

      for (const a of this.agents.values()) {
        const desk = DESKS[a.id] || { x: 480, y: 240 };
        if (this.meetingDeptIds.includes(a.id) && meetIdx < MEETING_SEATS.length) {
          const seat = MEETING_SEATS[meetIdx++];
          a.tx = seat.x;
          a.ty = seat.y;
          a.state = "meeting";
        } else if (!a.enabled) {
          const spot = LOUNGE_SPOTS[loungeIdx++ % LOUNGE_SPOTS.length];
          a.tx = spot.x;
          a.ty = spot.y;
          a.state = "paused";
        } else if (a.hitlCount > 0) {
          const spot = ALERT_SPOTS[alertIdx++ % ALERT_SPOTS.length];
          a.tx = spot.x;
          a.ty = spot.y;
          a.state = "hitl";
        } else if (a.openCount > 0) {
          a.tx = desk.x;
          a.ty = desk.y + 18;
          a.state = "working";
        } else {
          // Idle avatars sit neatly at desks or lounge
          if (loungeIdx < 4) {
            const spot = LOUNGE_SPOTS[loungeIdx++];
            a.tx = spot.x;
            a.ty = spot.y;
            a.state = "lounge";
          } else {
            a.tx = desk.x;
            a.ty = desk.y + 18;
            a.state = "idle";
          }
        }
      }
    }

    getCanvasCoords(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * W,
        y: ((e.clientY - rect.top) / rect.height) * H
      };
    }

    hitTest(mx, my) {
      for (const a of this.agents.values()) {
        if (Math.hypot(mx - a.x, my - a.y) < 26) return a.id;
      }
      return null;
    }

    bindEvents() {
      this.canvas.addEventListener("mousemove", (e) => {
        const { x, y } = this.getCanvasCoords(e);
        this.hoveredId = this.hitTest(x, y);
        this.canvas.style.cursor = this.hoveredId ? "pointer" : "default";
      });
      this.canvas.addEventListener("click", (e) => {
        const { x, y } = this.getCanvasCoords(e);
        const hit = this.hitTest(x, y);
        if (hit && this.onSelectDept) this.onSelectDept(hit);
      });
    }

    drawRoundedRect(x, y, w, h, r, fill, stroke) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
    }

    drawFloor() {
      const ctx = this.ctx;
      const bg = this.dark ? "#0f1524" : "#f8fafc";
      const grid = this.dark ? "rgba(255,255,255,0.035)" : "rgba(15,23,42,0.04)";
      const zoneFill = this.dark ? "rgba(30,41,59,0.55)" : "rgba(241,245,249,0.9)";
      const zoneStroke = this.dark ? "#28354f" : "#cbd5e1";
      const labelColor = this.dark ? "#94a3b8" : "#64748b";

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Floor grid
      ctx.strokeStyle = grid;
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const isEn = this.lang === "en";

      // Zone 1: Core Bay
      this.drawRoundedRect(55, 42, 290, 235, 14, zoneFill, zoneStroke);
      ctx.fillStyle = labelColor; ctx.font = "bold 11px Inter, sans-serif";
      ctx.fillText(isEn ? "⭐ CORE ENGINEERING & PRODUCT" : "⭐ KHỐI CỐT LÕI (KỸ THUẬT & SẢN PHẨM)", 70, 62);

      // Zone 2: CEO Approval Beacon
      this.drawRoundedRect(375, 42, 210, 82, 14, this.dark ? "rgba(245,158,11,0.12)" : "#fffbeb", "#f59e0b");
      ctx.fillStyle = "#d97706";
      ctx.fillText(isEn ? "🔔 CEO APPROVAL DESK" : "🔔 CỔNG DUYỆT SẾP (HITL)", 392, 62);

      // Zone 3: Meeting Room (Center)
      this.drawRoundedRect(375, 142, 210, 155, 14, this.dark ? "rgba(59,130,246,0.12)" : "#eff6ff", "#3b82f6");
      ctx.fillStyle = this.dark ? "#93c5fd" : "#1d4ed8";
      ctx.fillText(isEn ? "🗣️ MEETING ROOM" : "🗣️ PHÒNG HỌP LIÊN PHÒNG", 392, 162);
      // Conference table
      this.drawRoundedRect(435, 196, 90, 48, 18, this.dark ? "#1e293b" : "#dbeafe", "#60a5fa");

      // Zone 4: Growth & Media Studio
      this.drawRoundedRect(615, 42, 290, 235, 14, zoneFill, zoneStroke);
      ctx.fillStyle = labelColor;
      ctx.fillText(isEn ? "🚀 GROWTH & YOUTUBE STUDIO" : "🚀 KHỐI TĂNG TRƯỞNG & YOUTUBE", 630, 62);

      // Zone 5: Governance Wing
      this.drawRoundedRect(55, 315, 650, 145, 14, zoneFill, zoneStroke);
      ctx.fillStyle = labelColor;
      ctx.fillText(isEn ? "🛡️ GOVERNANCE, LEGAL & OPS WING" : "🛡️ KHỐI PHÁP CHẾ, TÀI CHÍNH, TỰ HỌC & HẠ TẦNG", 70, 335);

      // Zone 6: Coffee Lounge
      this.drawRoundedRect(725, 315, 180, 145, 14, this.dark ? "rgba(34,197,94,0.10)" : "#f0fdf4", "#22c55e");
      ctx.fillStyle = this.dark ? "#86efac" : "#15803d";
      ctx.fillText(isEn ? "☕ COFFEE LOUNGE" : "☕ GÓC CÀ PHÊ (RẢNH)", 740, 335);
      // Sofa
      this.drawRoundedRect(755, 392, 120, 24, 8, this.dark ? "#166534" : "#bbf7d0", "#22c55e");

      // Draw all 12 desks
      for (const [id, d] of Object.entries(DESKS)) {
        const agent = this.agents.get(id);
        const working = agent && agent.state === "working";
        this.drawRoundedRect(d.x - 30, d.y - 14, 60, 22, 5, this.dark ? "#1e293b" : "#e2e8f0", this.dark ? "#334155" : "#cbd5e1");
        // Monitor
        this.drawRoundedRect(d.x - 10, d.y - 10, 20, 10, 2, working ? "#38bdf8" : (this.dark ? "#0f172a" : "#94a3b8"), null);
      }
    }

    drawAgent(a) {
      const ctx = this.ctx;
      const dx = a.tx - a.x;
      const dy = a.ty - a.y;
      const dist = Math.hypot(dx, dy);
      const walking = dist > 1.5;

      if (walking) {
        a.x += dx * 0.08;
        a.y += dy * 0.08;
      }

      const bob = walking
        ? Math.sin(this.t * 0.35) * 3
        : (a.state === "working" ? Math.sin(this.t * 0.25) * 1.2 : Math.sin(this.t * 0.07 + a.x) * 1);

      const cx = a.x;
      const cy = a.y + bob;
      const isHovered = this.hoveredId === a.id;

      // Hover glow ring
      if (isHovered) {
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(59, 130, 246, 0.22)";
        ctx.fill();
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Shadow
      ctx.beginPath();
      ctx.ellipse(a.x, a.y + 15, 12, 4.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fill();

      // Body (pixel-styled rounded torso)
      this.drawRoundedRect(cx - 11, cy - 2, 22, 16, 6, a.enabled ? a.color : "#64748b", "#ffffff");
      // Head
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 10, 0, Math.PI * 2);
      ctx.fillStyle = this.dark ? "#fde68a" : "#fed7aa";
      ctx.fill();
      ctx.strokeStyle = this.dark ? "#0f172a" : "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Department emoji icon on chest
      ctx.font = "11px Segoe UI Emoji, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(a.icon || "🤖", cx, cy + 10);

      // Alert beacon if HITL
      if (a.state === "hitl") {
        const pulse = 8 + Math.sin(this.t * 0.2) * 2;
        ctx.beginPath();
        ctx.arc(cx + 14, cy - 18, pulse, 0, Math.PI * 2);
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px Inter, sans-serif";
        ctx.fillText("!", cx + 14, cy - 14);
      }

      // Name plate below avatar
      const name = this.lang === "en" ? (a.enShortName || a.id) : (a.viName || a.id);
      const shortName = name.length > 15 ? name.slice(0, 14) + "…" : name;
      ctx.font = "600 10.5px Inter, sans-serif";
      const tw = ctx.measureText(shortName).width + 10;
      this.drawRoundedRect(cx - tw / 2, a.y + 18, tw, 15, 5, this.dark ? "rgba(15,23,42,0.85)" : "rgba(255,255,255,0.92)", this.dark ? "#334155" : "#cbd5e1");
      ctx.fillStyle = this.dark ? "#e2e8f0" : "#0f172a";
      ctx.fillText(shortName, cx, a.y + 29);

      // Speech bubble for hovered / active / meeting / HITL agents
      if (isHovered || a.state === "hitl" || a.state === "meeting" || (a.state === "working" && a.currentTask)) {
        let bubble = "";
        if (a.state === "meeting") bubble = this.lang === "en" ? "🗣️ Discussing..." : "🗣️ Đang họp...";
        else if (a.state === "hitl") bubble = this.lang === "en" ? "⚠️ Needs CEO!" : "⚠️ Chờ Sếp duyệt!";
        else if (a.state === "working") bubble = "⌨️ " + (a.currentTask || "").slice(0, 18) + "…";
        else if (isHovered) bubble = this.lang === "en" ? "💬 Click to chat" : "💬 Bấm để chat";

        if (bubble) {
          ctx.font = "600 10px Inter, sans-serif";
          const bw = ctx.measureText(bubble).width + 12;
          this.drawRoundedRect(cx - bw / 2, cy - 39, bw, 17, 6, this.dark ? "#1e293b" : "#ffffff", a.state === "hitl" ? "#ef4444" : "#3b82f6");
          ctx.fillStyle = this.dark ? "#f8fafc" : "#0f172a";
          ctx.fillText(bubble, cx, cy - 27);
        }
      }
      ctx.textAlign = "left";
    }

    drawInteractions() {
      const ctx = this.ctx;
      const activeFlows = this.interactions.filter(
        (f) => f.active && f.from_dept && f.to_dept && this.agents.has(f.from_dept) && this.agents.has(f.to_dept) && f.from_dept !== f.to_dept
      );
      for (const f of activeFlows) {
        const a = this.agents.get(f.from_dept);
        const b = this.agents.get(f.to_dept);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - 28;
        const color = f.type === "veto" ? "#ef4444" : f.type === "approval" ? "#f59e0b" : "#3b82f6";

        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -this.t * 0.6;
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.72;
        ctx.stroke();

        // Moving packet dot along the quadratic Bezier curve
        const u = ((this.t * 0.012) % 1);
        const inv = 1 - u;
        const px = inv * inv * a.x + 2 * inv * u * mx + u * u * b.x;
        const py = inv * inv * a.y + 2 * inv * u * my + u * u * b.y;
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }

    loop() {
      this.t++;
      this.drawFloor();
      this.drawInteractions();
      for (const a of this.agents.values()) {
        this.drawAgent(a);
      }
      requestAnimationFrame(() => this.loop());
    }
  }

  window.VirtualOfficeCanvas = VirtualOfficeCanvas;
})();
