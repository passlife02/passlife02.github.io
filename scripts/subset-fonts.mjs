#!/usr/bin/env node
/* Rebuild the 900-weight Noto Sans SC glyph subset after copy changes.
 * One-time tooling (not a site dependency):
 *   python -m pip install fonttools brotli
 * Then: node scripts/subset-fonts.mjs
 * Source: Google Fonts / Noto Sans SC (OFL 1.1), pinned to wght=900, then
 * subset to every character found in the page and its data/rendering scripts.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve(import.meta.dirname, '..');
const sources = ['index.html', 'assets/js/content.js', 'assets/js/art.js', 'assets/js/ark.js', 'assets/js/requiem.js', 'assets/js/stage.js', 'assets/js/frame.js'];
const chars = new Set();
for (const rel of sources) {
  const txt = await fsp.readFile(path.join(root, rel), 'utf8');
  for (const ch of txt) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x20 && cp !== 0x7f && cp !== 0xfeff) chars.add(ch);
  }
}
for (const ch of '，。、；：？！“”‘’（）《》「」『』【】…—·×→←↑↓↗↘✓✕①②③④⑤') chars.add(ch);
const text = [...chars].sort().join('');
const charsFile = path.join(root, 'scripts/noto-sans-sc-900.chars.txt');
await fsp.writeFile(charsFile, text + '\n');

const tmp = path.join(os.tmpdir(), 'passlife02-fonts');
fs.mkdirSync(tmp, { recursive: true });
const source = path.join(tmp, 'NotoSansSC-wght.ttf');
const instance = path.join(tmp, 'NotoSansSC-900.ttf');
if (!fs.existsSync(source)) {
  const url = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Font source download ${res.status}`);
  fs.writeFileSync(source, Buffer.from(await res.arrayBuffer()));
}
function run(args) {
  const r = spawnSync('python', args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('fonttools failed: ' + (r.stderr || r.stdout).split('\n').slice(-6).join(' '));
}
run(['-m', 'fontTools.varLib.instancer', source, 'wght=900', '-o', instance]);
const out = path.join(root, 'assets/fonts/noto-sans-sc-900.woff2');
run(['-m', 'fontTools.subset', instance, '--text-file=' + charsFile, '--flavor=woff2', '--output-file=' + out,
  '--layout-features=*', '--no-hinting', '--desubroutinize']);
const size = fs.statSync(out).size;
if (size < 20000) throw new Error('Unexpectedly small WOFF2: ' + size);
console.log(`Noto Sans SC 900: ${[...text].length} requested chars, ${size} bytes`);
