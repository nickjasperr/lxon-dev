// autobuild.js  (run with: node autobuild.js)
// Builds once, then watches for changes forever and rebuilds by running build.js.
// Each build runs in a fresh node process, so nothing (module cache, navTree, ...) can go stale.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { PAGES_DIR, NAV_DIR } from './build/config.js';
import { preparePage, writePages } from './build/pages.js';

const COPY = 'copy';
const REGISTRY = 'link-registry.js';

const POLL_PAGES_MS = 200;   // pages/ (the one you edit constantly)
const POLL_OTHER_MS = 1500;  // copy/, nav-tree/, link-registry.js
const OFFSET_MS = 50;       // second group starts this much later

// ---------------------------------------------------------------- look

const ansi = (code) => (s) => `\x1b[${code}m${s}\x1b[0m`;
const bold = ansi('1');
const dim = ansi('90');
const red = ansi('31');
const green = ansi('32');
const yellow = ansi('33');
const cyan = ansi('36');
const white = ansi('97');

const TTY = process.stdout.isTTY;
const WIDTH = Math.max(30, Math.min((process.stdout.columns || 70) - 4, 64));
const HIDE_CURSOR = '\x1b[?25l';
const SHOW_CURSOR = '\x1b[?25h';
const CLEAR_LINE = '\r\x1b[2K';

const clock = () => new Date().toLocaleTimeString('en-GB');
const rule = (ch = '─') => dim(ch.repeat(WIDTH));
const slash = (p) => p.replaceAll('\\', '/');

function header() {
  console.log();
  console.log(`  ${bold(cyan('AUTOBUILD SEXER x3000 v2.999'))}`);
  console.log(`  ${rule('━')}`);
  console.log(`  ${dim('watching')}  ${PAGES_DIR}/  ${COPY}/  ${NAV_DIR}/  ${REGISTRY}`);
}

function buildHeader(reasons) {
  const shown = reasons.slice(0, 2).map(slash).join(', ') + (reasons.length > 2 ? ` +${reasons.length - 2} more` : '');
  console.log(`  ${rule()}`);
  console.log(`  ${dim(clock())}  ${white(shown)}`);
}

// Two lines that keep replacing themselves, glued under the header:
//   ████████░░░░░░░░  12/38
//   color/srgb
// The cursor always rests at the start of the bar line, so the result can be printed over them.
function drawProgress(done, total, name = '') {
  if (!TTY) return;
  const size = 24;
  const ratio = total ? done / total : 0;
  const filled = Math.round(ratio * size);
  const bar = green('█'.repeat(filled)) + dim('░'.repeat(size - filled));
  const count = total ? `${done}`.padStart(`${total}`.length) + dim('/') + total : '';
  const label = name.slice(0, Math.max(10, (process.stdout.columns || 80) - 6));
  process.stdout.write(`${CLEAR_LINE}  ${bar}  ${count}\n${CLEAR_LINE}  ${white(label)}\x1b[1A\r`);
}

function clearLine() {
  if (TTY) process.stdout.write(CLEAR_LINE);
}

function clearProgress() {
  if (TTY) process.stdout.write(`${CLEAR_LINE}\n${CLEAR_LINE}\x1b[1A\r`);
}

// Pulls the readable part out of a crashed node process's stderr.
function readError(stderr) {
  const lines = stderr.split(/\r?\n/);
  const start = lines.findIndex((l) => /^\w*Error: /.test(l));
  if (start === -1) return lines.filter(Boolean).slice(-6);
  const out = [];
  for (let i = start; i < lines.length; i++) {
    if (/^\s+at /.test(lines[i])) break;
    out.push(lines[i].replace(/^\w*Error: /, ''));
  }
  return out.filter((l) => l.trim() !== '');
}

// Turns the crash output into [{ file, where, msg }].
// Problems look like "Values > Text > String (pages\string.html): page has no <body>"
function readProblems(stderr) {
  const lines = readError(stderr);
  const isList = lines.length > 0 && /problem\(s\):\s*$/.test(lines[0]);
  const raw = [];
  if (isList) {
    for (const line of lines.slice(1)) {
      const item = line.match(/^\s*-\s+(.*)$/);
      if (item) raw.push(item[1]);
      else if (raw.length) raw[raw.length - 1] += ' ' + line.trim();
    }
  } else {
    raw.push(lines.join(' ').trim() || 'unknown error');
    return [{ file: null, where: null, msg: raw[0] }];
  }
  return raw.map((r) => {
    let m = r.match(/^(.*?) \(([^()]+)\): (.*)$/);
    if (m) return { where: m[1], file: m[2], msg: m[3] };
    m = r.match(/^(.*?): (.*)$/);
    if (m) {
      const expected = m[2].match(/\(expected (.+)\)$/);
      return { where: m[1], file: expected ? expected[1] : null, msg: m[2] };
    }
    return { file: null, where: null, msg: r };
  });
}

function printFailure(stderr, ms) {
  console.log(`  ${red('✖ Failed')}  ${dim(`${ms}ms`)}`);
  const problems = readProblems(stderr);
  const w = Math.max(0, ...problems.map((p) => (p.file || '').length));
  problems.forEach((p, i) => {
    if (p.file) console.log(`  ${white('•')} ${white(p.file.padEnd(w))}    ${dim(p.where || '')}`);
    else if (p.where) console.log(`  ${white('•')} ${white(p.where)}`);
    else console.log(`  ${white('•')} ${red(p.msg)}`);
    if (p.file || p.where) console.log(`      ${red(p.msg)}`);
    if (i < problems.length - 1) console.log();
  });
}

function printSuccess(stdout, ms, single) {
  if (single) return console.log(`  ${green('✔ Built page')}  ${dim(`${ms}ms`)}`);
  const count = stdout.match(/Built (\d+) pages/)?.[1];
  console.log(`  ${green(`✔ Built${count ? ` ${count} pages` : ''}`)}  ${dim(`${ms}ms`)}`);
}

// ---------------------------------------------------------------- build

// If the batch is exactly one existing .html file inside pages/, returns its path (only that page is rebuilt).
// Anything else (several files, copy/, nav-tree/, link-registry.js, a deleted file, startup) rebuilds everything.
function singlePage(reasons) {
  if (reasons.length !== 1) return null;
  const file = reasons[0];
  const rel = path.relative(PAGES_DIR, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
  if (!file.endsWith('.html') || !fs.existsSync(file) || !fs.existsSync('docs')) return null;
  return file;
}

function runBuild(reasons) {
  return new Promise(async (resolve) => {
    const start = Date.now();
    const page = singlePage(reasons);
    buildHeader(reasons);
    if (TTY) process.stdout.write(HIDE_CURSOR);

    // single page: run in this process, nothing gets re-loaded
    if (page) {
      if (TTY) process.stdout.write(`  ${yellow('• Building page')}`);
      try {
        writePages(await preparePage(page), 'docs');
        clearLine();
        printSuccess('', Date.now() - start, true);
      } catch (err) {
        clearLine();
        printFailure(`Error: ${err.message}`, Date.now() - start);
      }
      if (TTY) process.stdout.write(SHOW_CURSOR);
      return resolve();
    }

    // everything else: fresh process, exactly as before
    drawProgress(0, 0);
    let stdout = '';
    let stderr = '';
    const child = spawn(process.execPath, ['build.js'], {
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      env: { ...process.env, NODE_NO_WARNINGS: '1' },
    });
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('message', (m) => {
      if (m?.type === 'progress') drawProgress(m.done, m.total, m.name);
    });
    child.on('error', (err) => {
      clearProgress();
      console.log(`  ${red('✖ Failed')}  ${dim('0ms')}`);
      console.log(`  ${white('•')} ${red(`Could not start build.js: ${err.message}`)}`);
      if (TTY) process.stdout.write(SHOW_CURSOR);
      resolve();
    });
    child.on('close', (code) => {
      clearProgress();
      if (TTY) process.stdout.write(SHOW_CURSOR);
      const ms = Date.now() - start;
      if (code === 0) printSuccess(stdout, ms, false);
      else printFailure(stderr, ms);
      resolve();
    });
  });
}

// One build at a time. Changes that arrive mid-build are batched into one more build afterwards.
let building = false;
let pending = [];

async function requestBuild(reasons) {
  pending.push(...reasons);
  if (building) return;
  building = true;
  try {
    while (pending.length > 0) {
      const batch = [...new Set(pending)];
      pending = [];
      await runBuild(batch);
    }
  } finally {
    building = false;
  }
}

// ---------------------------------------------------------------- watching

// Maps every file under the given files/folders to "modified time:size".
function snapshot(targets) {
  const snap = new Map();
  const visit = (p) => {
    let stat;
    try {
      stat = fs.statSync(p);
    } catch {
      return; // missing right now (deleted, or mid-save)
    }
    if (stat.isDirectory()) {
      let entries = [];
      try {
        entries = fs.readdirSync(p);
      } catch {}
      for (const entry of entries) visit(path.join(p, entry));
    } else {
      snap.set(p, `${stat.mtimeMs}:${stat.size}`);
    }
  };
  targets.forEach(visit);
  return snap;
}

// Paths that were added, removed or modified between two snapshots.
function diff(before, after) {
  const changed = [];
  for (const [file, sig] of after) if (before.get(file) !== sig) changed.push(file);
  for (const file of before.keys()) if (!after.has(file)) changed.push(file);
  return changed;
}

function watch(targets, interval, startDelay) {
  let last = snapshot(targets);
  const poll = () => {
    const now = snapshot(targets);
    const changed = diff(last, now);
    last = now;
    if (changed.length > 0) requestBuild(changed); // or scheduleBuild(changed) if you added the debounce
  };
  setTimeout(() => setInterval(poll, interval), startDelay);
}

// ---------------------------------------------------------------- go

process.on('SIGINT', () => {
  if (TTY) process.stdout.write(SHOW_CURSOR);
  console.log(`\n  ${dim('stopped')}\n`);
  process.exit(0);
});

header();

// baseline snapshots first, so edits made while the first build runs still trigger a rebuild
watch([PAGES_DIR], POLL_PAGES_MS, 0);
watch([COPY, NAV_DIR, REGISTRY], POLL_OTHER_MS, OFFSET_MS);

await requestBuild(['']);