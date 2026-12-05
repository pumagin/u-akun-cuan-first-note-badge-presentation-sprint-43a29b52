// FIRST NOTE Badge Presentation Sprint — entry image generator.
// Renders a clean 1024x1024 "Detail Passport" stamp for the FIRST NOTE badge:
// name ginmoney.ai, Prelude Pass #830, the 8-note melody, badge token #537.
// Pure Node stdlib: own tiny bitmap font + own PNG encoder (zlib deflate).
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { join, resolve } from "node:path";

const W = 1024;
const H = 1024;

// ---------- palette ----------
const NAVY_TOP: RGB = [13, 19, 48];
const NAVY_BOT: RGB = [26, 35, 80];
const GOLD: RGB = [242, 193, 78];
const GOLD_BRIGHT: RGB = [255, 217, 122];
const GOLD_DARK: RGB = [185, 138, 30];
const WHITE: RGB = [245, 247, 255];
const MUTED: RGB = [154, 167, 214];
const STAFF: RGB = [107, 123, 184];
const CARD: RGB = [17, 25, 60];

type RGB = [number, number, number];

// ---------- pixel buffer (RGB) ----------
const px = new Uint8Array(W * H * 3);
function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}
function fillRect(x0: number, y0: number, w: number, h: number, c: RGB): void {
  for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) {
    for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) setPixel(x, y, c);
  }
}
function fillEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPixel(x, y, c);
    }
  }
}
function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  fillEllipse(cx, cy, r, r, c);
}
function ring(cx: number, cy: number, rOuter: number, rInner: number, c: RGB): void {
  for (let y = Math.floor(cy - rOuter); y <= Math.ceil(cy + rOuter); y++) {
    for (let x = Math.floor(cx - rOuter); x <= Math.ceil(cx + rOuter); x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= rOuter && d >= rInner) setPixel(x, y, c);
    }
  }
}

// ---------- 5x7 bitmap font (own hand-drawn glyphs) ----------
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "...#.", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".###."],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
  i: [".....", "..#..", ".....", ".##..", "..#..", "..#..", ".###."],
  m: [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  n: [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  y: [".....", ".....", "#...#", "#...#", ".####", "....#", ".###."],
  g: [".....", ".###.", "#...#", "#...#", ".####", "#...#", ".###."],
  r: [".....", ".....", "####.", "#...#", "#....", "#....", "#...."],
  l: [".....", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#...#", ".###."],
  d: [".....", "....#", "....#", ".####", "#...#", "#...#", ".###."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  b: [".....", "#....", "#....", "####.", "#...#", "#...#", "####."],
  t: [".....", "..#..", "..#..", "#####", "..#..", "..#..", "..#.."],
  c: [".....", ".....", ".####", "#....", "#....", "#....", ".####"],
  h: [".....", "#....", "#....", "####.", "#...#", "#...#", "#...#"],
  k: [".....", "#....", "#....", "#..#.", "#.#..", "##...", "#..#."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  "#": [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  "·": [".....", ".....", ".##..", ".##..", ".....", ".....", "....."],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}
function drawText(s: string, cx: number, topY: number, scale: number, c: RGB): void {
  let x = Math.round(cx - textWidth(s, scale) / 2);
  for (const ch of s) {
    const g = FONT[ch] ?? FONT[" "];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r][col] === "#") {
          fillRect(x + col * scale, topY + r * scale, scale, scale, c);
        }
      }
    }
    x += 6 * scale;
  }
}

// ---------- PNG encoder (color type 2, 8-bit, filter 0) ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  dv.setUint32(8 + data.length, crc);
  return out;
}
function encodePNG(): Buffer {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W);
  dv.setUint32(4, H);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", new Uint8Array(0)),
  ]);
}

// ---------- output dir ----------
function outputDir(): string {
  const root = resolve(import.meta.dirname ?? ".");
  const env = process.env.MAKEFUN_OUTPUT_DIR;
  if (!env) return join(root, "out");
  return env.startsWith("/") ? env : resolve(root, env);
}

// ---------- draw the passport ----------
function draw(): void {
  // vertical gradient background
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const c: RGB = [
      Math.round(NAVY_TOP[0] + (NAVY_BOT[0] - NAVY_TOP[0]) * t),
      Math.round(NAVY_TOP[1] + (NAVY_BOT[1] - NAVY_TOP[1]) * t),
      Math.round(NAVY_TOP[2] + (NAVY_BOT[2] - NAVY_TOP[2]) * t),
    ];
    fillRect(0, y, W, 1, c);
  }
  // gold double frame
  fillRect(24, 24, W - 48, 6, GOLD);
  fillRect(24, H - 30, W - 48, 6, GOLD);
  fillRect(24, 24, 6, H - 48, GOLD);
  fillRect(W - 30, 24, 6, H - 48, GOLD);
  fillRect(40, 40, W - 80, 2, GOLD_DARK);
  fillRect(40, H - 42, W - 80, 2, GOLD_DARK);
  fillRect(40, 40, 2, H - 80, GOLD_DARK);
  fillRect(W - 42, 40, 2, H - 80, GOLD_DARK);

  // header
  drawText("SYMPHONY · PRELUDE", 512, 66, 3, GOLD);
  drawText("FIRST NOTE", 512, 108, 10, GOLD_BRIGHT);
  drawText("DETAIL PASSPORT", 512, 196, 4, MUTED);

  // badge medallion: gold ring + dark disc + vector quaver note
  const cx = 512;
  const cy = 392;
  fillCircle(cx, cy, 108, GOLD);
  fillCircle(cx, cy, 98, GOLD_DARK);
  fillCircle(cx, cy, 90, CARD);
  ring(cx, cy, 90, 86, GOLD);
  // quaver: note head + stem + flag
  fillEllipse(cx - 26, cy + 34, 26, 18, GOLD_BRIGHT);
  fillEllipse(cx - 26, cy + 34, 15, 9, CARD);
  fillRect(cx - 4, cy - 62, 9, 96, GOLD_BRIGHT);
  // flag: curved quad approximated by stacked bars
  const flag = [
    [0, 46], [4, 52], [8, 56], [12, 58], [16, 58], [20, 56], [24, 52], [28, 46], [32, 38], [34, 28],
  ] as const;
  for (const [dx, len] of flag) fillRect(cx + 5 + dx, cy - 62 + (46 - len), 5, len, GOLD_BRIGHT);
  drawText("1st", cx, cy + 62, 3, GOLD);

  // name + pass
  drawText("GINMONEY.AI", 512, 540, 7, WHITE);
  drawText("Prelude Pass #830", 512, 606, 5, GOLD);

  // melody staff
  drawText("MY MELODY", 512, 652, 4, GOLD);
  const staffTop = 760;
  const stepPx = 6.5; // per diatonic step
  const yOfStep = (step: number) => Math.round(812 - (step - 2) * stepPx);
  for (let i = 0; i < 5; i++) {
    fillRect(96, staffTop + i * 13, 832, 3, STAFF);
  }
  // notes: [label, diatonic step, beats]
  const notes: Array<[string, number, number]> = [
    ["C4", 0, 1], ["C4", 0, 1], ["G5", 11, 1], ["E5", 9, 1],
    ["G5", 11, 1], ["E4", 2, 1], ["A5", 12, 0.5], ["E4", 2, 0.5],
  ];
  notes.forEach(([label, step, beats], i) => {
    const nx = 150 + i * 105;
    const ny = yOfStep(step);
    // ledger lines where needed
    if (step <= 0) fillRect(nx - 26, 825, 52, 3, STAFF);
    if (step >= 12) fillRect(nx - 26, 747, 52, 3, STAFF);
    // head: filled for 1 beat, hollow for 1/2 beat
    if (beats === 1) {
      fillEllipse(nx, ny, 17, 12, WHITE);
    } else {
      fillEllipse(nx, ny, 17, 12, WHITE);
      fillEllipse(nx, ny, 10, 6, NAVY_BOT);
    }
    // stem up
    fillRect(nx + 14, ny - 58, 5, 58, WHITE);
    // label under staff
    drawText(label, nx, 852, 4, WHITE);
    drawText(beats === 1 ? "1 beat" : "1/2 beat", nx, 884, 2, MUTED);
  });

  // footer
  drawText("Badge #537 · Soundcheck check-in · BNB Chain", 512, 946, 3, GOLD);
}

function main(): void {
  draw();
  const out = outputDir();
  mkdirSync(out, { recursive: true });
  const png = encodePNG();
  writeFileSync(join(out, "entry.png"), png);
  console.log(`wrote ${join(out, "entry.png")} (${png.length} bytes, ${W}x${H})`);
}

main();
