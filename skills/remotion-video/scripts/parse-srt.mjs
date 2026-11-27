#!/usr/bin/env node
// parse-srt.mjs — 把 SRT 字幕解析成归一化 cues,并给出总时长。
// 用法: node parse-srt.mjs <字幕.srt>
// 输出(stdout, JSON): { totalSec, count, cues:[{i, startSec, endSec, text}] }
// 说明:只负责"解析时间戳 + 文本",不做画面切分——切分/选场景是 skill(模型)的活。

import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("用法: node parse-srt.mjs <字幕.srt>");
  process.exit(1);
}

const toSec = (t) => {
  // 00:00:01,466 或 00:00:01.466(小时位放宽到 3 位,长音频不会被截掉)
  const m = t.trim().match(/(\d{1,3}):(\d{2}):(\d{2})[,.](\d{1,3})/);
  if (!m) return null;
  const [, h, mm, ss, ms] = m;
  return +h * 3600 + +mm * 60 + +ss + +ms.padEnd(3, "0") / 1000;
};

let raw;
try {
  raw = readFileSync(file, "utf8");
} catch (e) {
  console.error(`读不到字幕文件: ${file}\n  ${e.code === "ENOENT" ? "文件不存在" : e.message}`);
  process.exit(1);
}
raw = raw.replace(/^﻿/, "").replace(/\r/g, "");
const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);

const cues = [];
for (const b of blocks) {
  const lines = b.split("\n");
  // 跳过纯序号行
  let idx = 0;
  if (/^\d+$/.test(lines[0].trim())) idx = 1;
  const timeLine = lines[idx] || "";
  const tm = timeLine.match(/(\d{1,3}:\d{2}:\d{2}[,.]\d{1,3})\s*-->\s*(\d{1,3}:\d{2}:\d{2}[,.]\d{1,3})/);
  if (!tm) continue;
  const startSec = toSec(tm[1]);
  const endSec = toSec(tm[2]);
  const text = lines.slice(idx + 1).join(" ").trim();
  if (startSec == null || endSec == null) continue;
  cues.push({ i: cues.length + 1, startSec: +startSec.toFixed(3), endSec: +endSec.toFixed(3), text });
}

if (!cues.length) {
  console.error(`没有从 ${file} 解析出任何字幕条目。\n  确认它是 SRT 格式(序号行 / 00:00:00,000 --> 00:00:03,500 / 文本),或先转成 SRT 再跑。`);
  process.exit(1);
}

// 总时长取所有 cue 的最大 endSec,不是最后一条——乱序/重叠的字幕(ASR 导出常见)
// 用最后一条会静默把整片截短。
const totalSec = +Math.max(...cues.map((c) => c.endSec)).toFixed(3);
process.stdout.write(JSON.stringify({ totalSec, count: cues.length, cues }, null, 2));
