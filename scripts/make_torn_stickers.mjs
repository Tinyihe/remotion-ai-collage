#!/usr/bin/env node
/**
 * 将纯白底孤立插画自动抠除背景，并沿异形物体轮廓生成「不规则手工撕纸暖白毛边（#FAF6EE）」+ 真实 RGBA 透明底 PNG。
 * 零第三方依赖，直接通过 ffmpeg 读写原始 RGBA 像素流：
 *   1. 四边种子 BFS 泛洪去白底（完整保护手机/电脑屏幕内部的白色高光不被误抠！）
 *   2. 距离场 + 多频噪波调制撕纸边缘（真实不规则锯齿纤维纸边，绝非矩形框）
 *   3. 自动裁切紧凑透明包围盒，避免画面错位
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const IN_DIR = process.argv[2] || 'public/assets/v2_jimeng/stickers_raw';
const OUT_DIR = process.argv[3] || 'public/assets/v2_jimeng/stickers_torn';
const WORK_SIZE = 768; // 高清 768x768 处理，边缘细腻且极快

fs.mkdirSync(OUT_DIR, { recursive: true });

function processImage(inFile, outFile) {
  // 1. Decode to 768x768 RGBA raw buffer via ffmpeg
  const raw = execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-i', inFile,
      '-vf', `scale=${WORK_SIZE}:${WORK_SIZE}:force_original_aspect_ratio=decrease,pad=${WORK_SIZE}:${WORK_SIZE}:(ow-iw)/2:(oh-ih)/2:color=white`,
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-',
    ],
    { maxBuffer: 64 * 1024 * 1024 }
  );

  const W = WORK_SIZE;
  const H = WORK_SIZE;
  const N = W * H;

  // 2. Border-seeded BFS flood-fill to mark exterior white/near-white background
  const bg = new Uint8Array(N);
  const queue = new Int32Array(N);
  let qHead = 0;
  let qTail = 0;

  const isNearWhite = (idx) => {
    const o = idx * 4;
    const r = raw[o];
    const g = raw[o + 1];
    const b = raw[o + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    // Bright & low-saturation background pixel
    return minC >= 224 && (maxC - minC) <= 24;
  };

  const tryPush = (x, y) => {
    const idx = y * W + x;
    if (!bg[idx] && isNearWhite(idx)) {
      bg[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < W; x++) {
    tryPush(x, 0);
    tryPush(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    tryPush(0, y);
    tryPush(W - 1, y);
  }

  while (qHead < qTail) {
    const idx = queue[qHead++];
    const x = idx % W;
    const y = (idx / W) | 0;
    if (x > 0) tryPush(x - 1, y);
    if (x < W - 1) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y < H - 1) tryPush(x, y + 1);
  }

  // 3. Two-pass Chamfer distance transform from foreground (bg === 0)
  const INF = 1e6;
  const dist = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    dist[i] = bg[i] === 0 ? 0 : INF;
  }

  // Forward pass
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const i = row + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (y > 0) {
        d = Math.min(d, dist[i - W] + 1);
        if (x > 0) d = Math.min(d, dist[i - W - 1] + 1.414);
        if (x < W - 1) d = Math.min(d, dist[i - W + 1] + 1.414);
      }
      dist[i] = d;
    }
  }

  // Backward pass
  for (let y = H - 1; y >= 0; y--) {
    const row = y * W;
    for (let x = W - 1; x >= 0; x--) {
      const i = row + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x < W - 1) d = Math.min(d, dist[i + 1] + 1);
      if (y < H - 1) {
        d = Math.min(d, dist[i + W] + 1);
        if (x < W - 1) d = Math.min(d, dist[i + W + 1] + 1.414);
        if (x > 0) d = Math.min(d, dist[i + W - 1] + 1.414);
      }
      dist[i] = d;
    }
  }

  // 4. Paint foreground + organic jagged hand-torn warm paper border (#FAF6EE) + true RGBA transparency
  const out = Buffer.alloc(N * 4);
  let minX = W, minY = H, maxX = 0, maxY = 0;

  // Deterministic seed per filename so each sticker has its own unique hand-torn deckle rhythm
  let seed = 0;
  for (let i = 0; i < inFile.length; i++) seed = (seed * 31 + inFile.charCodeAt(i)) % 1000;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = i * 4;
      const d = dist[i];

      if (d === 0) {
        // Original foreground artwork (keep crisp, slightly warm archival tone)
        out[o] = raw[o];
        out[o + 1] = raw[o + 1];
        out[o + 2] = raw[o + 2];
        out[o + 3] = 255;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      } else {
        // Multi-frequency organic hand-torn deckle border width (13px..26px)
        const n1 = Math.sin(x * 0.055 + y * 0.042 + seed) * 4.2;
        const n2 = Math.cos(x * 0.145 - y * 0.125 + seed * 1.7) * 2.8;
        const n3 = Math.sin(x * 0.34 + y * 0.29 + seed * 0.6) * 1.7;
        const n4 = Math.cos(x * 0.68 - y * 0.61) * 0.9;
        const tornEdge = 17.5 + n1 + n2 + n3 + n4;

        if (d <= tornEdge + 1.2) {
          // Subtle archival paper grain on the torn border (#FAF6EE)
          const grain = (((x * 37 + y * 17 + seed) % 7) - 3) * 1.2;
          // Slight warm darkened fiber edge right at the tear lip
          const lipDark = d > tornEdge - 2.2 ? -10 : 0;
          out[o] = Math.max(0, Math.min(255, Math.round(250 + grain + lipDark)));
          out[o + 1] = Math.max(0, Math.min(255, Math.round(246 + grain + lipDark)));
          out[o + 2] = Math.max(0, Math.min(255, Math.round(238 + grain + lipDark)));

          const alpha =
            d <= tornEdge - 0.5
              ? 255
              : Math.max(0, Math.min(255, Math.round(((tornEdge + 1.2 - d) / 1.7) * 255)));
          out[o + 3] = alpha;

          if (alpha > 10) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    }
  }

  // 5. Tightly crop to bounding box + 8px transparent padding
  const pad = 8;
  const cx0 = Math.max(0, minX - pad);
  const cy0 = Math.max(0, minY - pad);
  const cx1 = Math.min(W - 1, maxX + pad);
  const cy1 = Math.min(H - 1, maxY + pad);
  const cw = Math.max(1, cx1 - cx0 + 1);
  const ch = Math.max(1, cy1 - cy0 + 1);

  const cropped = Buffer.alloc(cw * ch * 4);
  for (let row = 0; row < ch; row++) {
    const srcStart = ((cy0 + row) * W + cx0) * 4;
    out.copy(cropped, row * cw * 4, srcStart, srcStart + cw * 4);
  }

  execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-y',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-s', `${cw}x${ch}`,
      '-i', '-',
      outFile,
    ],
    { input: cropped, maxBuffer: 64 * 1024 * 1024 }
  );

  console.log(`✅ ${path.basename(outFile)} (${cw}x${ch} RGBA torn-paper PNG)`);
}

const files = fs
  .readdirSync(IN_DIR)
  .filter((f) => f.endsWith('.png'))
  .sort();

for (const f of files) {
  processImage(path.join(IN_DIR, f), path.join(OUT_DIR, f));
}
