const fs = require('fs');
const env = process.env;
const inDir = env.MAKEFUN_INPUT_DIR || '/input';
const outDir = env.MAKEFUN_OUTPUT_DIR || '/output';

let name = null;
try {
  const files = fs.readdirSync(inDir);
  for (let i = 0; i < files.length; i++) {
    if (files[i].endsWith('.in')) { name = files[i]; break; }
  }
  if (name === null && files.length > 0) name = files[0];
} catch (e) { /* no input dir: fall back to stdin */ }

const b = name === null ? fs.readFileSync(0) : fs.readFileSync(inDir + '/' + name);
const n = b.length;

// Open-addressing hash table keyed by the word's bytes in b (start+len),
// so counting allocates no string per token. FNV-1a is accumulated
// during the single scan; occupied slots are listed for the top-10 pass.
let cap = 1024;
while (cap < n / 32) cap <<= 1;
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let hashes = new Int32Array(cap);
let occ = new Int32Array(cap);
let occLen = 0;

function grow() {
  const oldStarts = starts, oldLens = lens, oldCounts = counts, oldHashes = hashes, oldOcc = occ, oldLen = occLen;
  cap <<= 1;
  mask = cap - 1;
  starts = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  hashes = new Int32Array(cap);
  occ = new Int32Array(cap);
  occLen = 0;
  for (let k = 0; k < oldLen; k++) {
    const o = oldOcc[k];
    let idx = oldHashes[o] & mask;
    while (starts[idx] >= 0) idx = (idx + 1) & mask;
    starts[idx] = oldStarts[o];
    lens[idx] = oldLens[o];
    counts[idx] = oldCounts[o];
    hashes[idx] = oldHashes[o];
    occ[occLen++] = idx;
  }
}

let st = -1;
let h = 0;
for (let i = 0; i <= n; i++) {
  const c = i < n ? b[i] : 32;
  if (c > 32) {
    if (st < 0) { st = i; h = 2166136261; }
    h ^= c;
    h = Math.imul(h, 16777619);
  } else if (st >= 0) {
    const len = i - st;
    let idx = h & mask;
    for (;;) {
      const cur = starts[idx];
      if (cur < 0) {
        starts[idx] = st;
        lens[idx] = len;
        counts[idx] = 1;
        hashes[idx] = h;
        occ[occLen++] = idx;
        if (occLen > (cap >> 1) + (cap >> 3)) grow();
        break;
      }
      if (hashes[idx] === h && lens[idx] === len) {
        let eq = true;
        for (let j = 0; j < len; j++) {
          if (b[cur + j] !== b[st + j]) { eq = false; break; }
        }
        if (eq) { counts[idx]++; break; }
      }
      idx = (idx + 1) & mask;
    }
    st = -1;
  }
}

// Partial selection: keep the best 10 (count desc, then word asc).
// Words are materialised only for candidates that can make the list.
const top = [];
for (let k = 0; k < occLen; k++) {
  const idx = occ[k];
  const c = counts[idx];
  if (top.length === 10 && c < top[9][1]) continue;
  const w = b.toString('latin1', starts[idx], starts[idx] + lens[idx]);
  if (top.length === 10 && c === top[9][1] && w > top[9][0]) continue;
  let i = top.length;
  while (i > 0 && (top[i - 1][1] < c || (top[i - 1][1] === c && top[i - 1][0] > w))) i--;
  top.splice(i, 0, [w, c]);
  if (top.length > 10) top.pop();
}

let out = '';
for (let i = 0; i < top.length; i++) out += top[i][0] + ' ' + top[i][1] + '\n';

if (name === null) {
  process.stdout.write(out);
} else {
  const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
  fs.writeFileSync(outDir + '/' + outName, out);
}
