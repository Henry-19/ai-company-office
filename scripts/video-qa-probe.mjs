#!/usr/bin/env node
/**
 * Automated Pre-Publish Video Technical QA Probe for 13-media-qa-growth.
 * Scans D:\Social\Video skill and D:\Social\Video study using ffprobe.
 * Usage: node scripts/video-qa-probe.mjs [targetDir]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const REPORT_OUT = path.join(ROOT, "data", "video-qa-report.json");

const SCAN_DIRS = process.argv[2]
  ? [process.argv[2]]
  : ["D:\\Social\\Video study", "D:\\Social\\Video skill"];

function walkMp4(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkMp4(full, acc);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".mp4")) acc.push(full);
  }
  return acc;
}

function probeVideo(filePath) {
  const raw = execFileSync(
    "ffprobe",
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", filePath],
    { encoding: "utf8" }
  );
  const info = JSON.parse(raw);
  const v = (info.streams || []).find((s) => s.codec_type === "video") || {};
  const a = (info.streams || []).find((s) => s.codec_type === "audio") || null;
  const duration = Number(info.format?.duration || v.duration || 0);
  const width = Number(v.width || 0);
  const height = Number(v.height || 0);
  const ratio = height ? Number((width / height).toFixed(3)) : 0;
  const isVertical916 = Math.abs(ratio - 0.5625) < 0.03 && height >= 1080;
  const sizeMB = Number((Number(info.format?.size || 0) / (1024 * 1024)).toFixed(2));
  const audioKbps = a ? Math.round(Number(a.bit_rate || 0) / 1000) : 0;

  const issues = [];
  if (!isVertical916) issues.push(`Aspect/Res check: ${width}x${height} (recommend 1080x1920 9:16)`);
  if (!a) issues.push("CRITICAL: Missing audio stream");
  else if (audioKbps > 0 && audioKbps < 96) issues.push(`Low audio bitrate (${audioKbps} kbps; target >= 128 kbps)`);
  if (duration < 20) issues.push(`Very short (${duration.toFixed(1)}s) — check value depth`);
  if (duration > 65) issues.push(`Long for Shorts/TikTok (${duration.toFixed(1)}s) — trim to 35-58s for higher completion`);

  const status = !a || width === 0 ? "VETOED" : issues.length === 0 ? "PASS" : "WARN";
  return {
    file: path.basename(filePath),
    folder: path.basename(path.dirname(filePath)),
    fullPath: filePath,
    width,
    height,
    durationSec: Number(duration.toFixed(1)),
    audioCodec: a ? a.codec_name : "NONE",
    audioKbps,
    sizeMB,
    status,
    issues
  };
}

const files = SCAN_DIRS.flatMap((d) => walkMp4(d));
const results = [];
for (const f of files) {
  try {
    results.push(probeVideo(f));
  } catch (err) {
    results.push({ file: path.basename(f), fullPath: f, status: "ERROR", issues: [err.message] });
  }
}

const summary = {
  scanned_at: new Date().toISOString(),
  total: results.length,
  pass: results.filter((r) => r.status === "PASS").length,
  warn: results.filter((r) => r.status === "WARN").length,
  vetoed: results.filter((r) => r.status === "VETOED" || r.status === "ERROR").length,
  videos: results
};

fs.mkdirSync(path.dirname(REPORT_OUT), { recursive: true });
fs.writeFileSync(REPORT_OUT, JSON.stringify(summary, null, 2), "utf8");

console.log(`Video QA Probe Complete: total=${summary.total}, PASS=${summary.pass}, WARN=${summary.warn}, VETOED=${summary.vetoed}`);
for (const r of results) {
  console.log(`  [${r.status}] ${r.folder}/${r.file} | ${r.width}x${r.height} | ${r.durationSec}s | audio:${r.audioCodec} ${r.audioKbps}k | ${r.issues.join("; ") || "OK"}`);
}
