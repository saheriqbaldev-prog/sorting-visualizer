'use strict';
// Sorting Visualizer: each algorithm is a generator that sorts the array in place
// and yields one event per step. The player turns events into bar colours.
//   { t: 'cmp',   i, j }  comparing a[i] and a[j]
//   { t: 'swap',  i, j }  a[i] and a[j] were swapped
//   { t: 'set',   i }     a[i] was overwritten (merge sort)
//   { t: 'pivot', i }     a[i] is the pivot / current minimum
//   { t: 'done',  i }     a[i] is in its final place

function* bubbleSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      yield { t: 'cmp', i: j, j: j + 1 };
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
        yield { t: 'swap', i: j, j: j + 1 };
      }
    }
    yield { t: 'done', i: n - 1 - i };
    if (!swapped) return; // already sorted: the rest is in place
  }
}

function* selectionSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    yield { t: 'pivot', i: min };
    for (let j = i + 1; j < n; j++) {
      yield { t: 'cmp', i: min, j };
      if (a[j] < a[min]) { min = j; yield { t: 'pivot', i: min }; }
    }
    if (min !== i) { [a[i], a[min]] = [a[min], a[i]]; yield { t: 'swap', i, j: min }; }
    yield { t: 'done', i };
  }
}

function* insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0) {
      yield { t: 'cmp', i: j - 1, j };
      if (a[j - 1] <= a[j]) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      yield { t: 'swap', i: j - 1, j };
      j--;
    }
  }
}

function* mergeSort(a) {
  const aux = a.slice();
  function* sort(lo, hi) {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    yield* sort(lo, mid);
    yield* sort(mid + 1, hi);
    for (let k = lo; k <= hi; k++) aux[k] = a[k];
    let i = lo, j = mid + 1;
    for (let k = lo; k <= hi; k++) {
      if (i > mid) a[k] = aux[j++];
      else if (j > hi) a[k] = aux[i++];
      else {
        yield { t: 'cmp', i: k, j: Math.min(j, hi) };
        a[k] = aux[j] < aux[i] ? aux[j++] : aux[i++];
      }
      yield { t: 'set', i: k };
      if (lo === 0 && hi === a.length - 1) yield { t: 'done', i: k };
    }
  }
  yield* sort(0, a.length - 1);
}

function* quickSort(a) {
  function* qs(lo, hi) {
    if (lo > hi) return;
    if (lo === hi) { yield { t: 'done', i: lo }; return; }
    // median of three keeps reversed / sorted inputs from going quadratic
    const mid = (lo + hi) >> 1;
    const m = [lo, mid, hi].sort((x, y) => a[x] - a[y])[1];
    if (m !== hi) { [a[m], a[hi]] = [a[hi], a[m]]; yield { t: 'swap', i: m, j: hi }; }
    const p = a[hi];
    yield { t: 'pivot', i: hi };
    let i = lo;
    for (let j = lo; j < hi; j++) {
      yield { t: 'cmp', i: j, j: hi };
      if (a[j] < p) {
        if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; yield { t: 'swap', i, j }; }
        i++;
      }
    }
    if (i !== hi) { [a[i], a[hi]] = [a[hi], a[i]]; yield { t: 'swap', i, j: hi }; }
    yield { t: 'done', i };
    yield* qs(lo, i - 1);
    yield* qs(i + 1, hi);
  }
  yield* qs(0, a.length - 1);
}

function* heapSort(a) {
  const n = a.length;
  function* sift(root, end) {
    while (2 * root + 1 <= end) {
      const child = 2 * root + 1;
      let big = root;
      yield { t: 'cmp', i: big, j: child };
      if (a[big] < a[child]) big = child;
      if (child + 1 <= end) {
        yield { t: 'cmp', i: big, j: child + 1 };
        if (a[big] < a[child + 1]) big = child + 1;
      }
      if (big === root) return;
      [a[root], a[big]] = [a[big], a[root]];
      yield { t: 'swap', i: root, j: big };
      root = big;
    }
  }
  for (let s = (n >> 1) - 1; s >= 0; s--) yield* sift(s, n - 1);
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    yield { t: 'swap', i: 0, j: end };
    yield { t: 'done', i: end };
    yield* sift(0, end - 1);
  }
}

const ALGOS = [
  { id: 'bubble', name: 'Bubble sort', run: bubbleSort, best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes',
    about: 'Walks through the list again and again, swapping neighbours that are in the wrong order. After each pass the largest value has "bubbled" to the end. It stops early if a pass makes no swaps.' },
  { id: 'selection', name: 'Selection sort', run: selectionSort, best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'No',
    about: 'Finds the smallest value in the unsorted part (purple) and swaps it to the front. Always makes the same number of comparisons, but very few swaps.' },
  { id: 'insertion', name: 'Insertion sort', run: insertionSort, best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes',
    about: 'Takes one value at a time and slides it left until it sits in the right place, like sorting cards in your hand. Very fast on nearly sorted data.' },
  { id: 'merge', name: 'Merge sort', run: mergeSort, best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes',
    about: 'Splits the list in half until each piece has one value, then merges the pieces back together in order. It writes values (red) instead of swapping them.' },
  { id: 'quick', name: 'Quick sort', run: quickSort, best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: 'No',
    about: 'Picks a pivot (purple, median of three), moves smaller values to its left and larger ones to its right, then sorts each side the same way.' },
  { id: 'heap', name: 'Heap sort', run: heapSort, best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: 'No',
    about: 'Builds a max-heap so the largest value sits at the top, swaps it to the end, and repairs the heap. Repeats until the heap is empty.' },
];

// ---------- state ----------
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const S = {
  algo: ALGOS[0], original: [], arr: [], bars: [], gen: null,
  running: false, finished: false, timer: 0,
  marks: [], pivot: -1, done: new Set(),
  cmp: 0, swap: 0, write: 0,
};

function makeArray(n, preset) {
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  let a;
  if (preset === 'few') {
    const vals = [18, 40, 62, 84, 100];
    a = Array.from({ length: n }, () => vals[rnd(0, vals.length - 1)]);
  } else {
    a = Array.from({ length: n }, () => rnd(5, 100));
    if (preset === 'nearly' || preset === 'reversed') a.sort((x, y) => x - y);
    if (preset === 'reversed') a.reverse();
    if (preset === 'nearly') for (let k = 0; k < Math.max(2, n / 10); k++) { const i = rnd(0, n - 1), j = rnd(0, n - 1); [a[i], a[j]] = [a[j], a[i]]; }
  }
  return a;
}

function build() {
  stage.innerHTML = '';
  const n = S.arr.length;
  stage.style.setProperty('--gap', n > 80 ? '1px' : n > 40 ? '2px' : '4px');
  const showLabels = n <= 30;
  S.bars = S.arr.map((v) => {
    const b = document.createElement('div');
    b.className = 'bar';
    b.style.height = v + '%';
    if (showLabels) { const s = document.createElement('span'); s.textContent = v; b.appendChild(s); }
    stage.appendChild(b);
    return b;
  });
}

function drawBar(i) {
  const b = S.bars[i];
  b.style.height = S.arr[i] + '%';
  if (b.firstChild) b.firstChild.textContent = S.arr[i];
}

function clearMarks() {
  for (const i of S.marks) S.bars[i] && S.bars[i].classList.remove('cmp', 'swap');
  S.marks = [];
}

function setPivot(i) {
  if (S.pivot >= 0 && S.bars[S.pivot]) S.bars[S.pivot].classList.remove('pivot');
  S.pivot = i;
  if (i >= 0) S.bars[i].classList.add('pivot');
}

function mark(cls, ...idx) {
  for (const i of idx) { S.bars[i].classList.add(cls); S.marks.push(i); }
}

function updateStats() {
  $('sCmp').textContent = S.cmp.toLocaleString();
  $('sSwap').textContent = S.swap.toLocaleString();
  $('sWrite').textContent = S.write.toLocaleString();
}

function setStatus(txt) { $('sStatus').textContent = txt; }

// ---------- sound ----------
let audio = null;
function beep(v) {
  if (!$('sound').checked) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = 'triangle';
  o.frequency.value = 180 + v * 7;
  g.gain.setValueAtTime(0.06, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.07);
  o.connect(g).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + 0.08);
}

// ---------- player ----------
function apply(ev) {
  clearMarks();
  switch (ev.t) {
    case 'cmp': S.cmp++; mark('cmp', ev.i, ev.j); return S.arr[ev.j];
    case 'swap': S.swap++; drawBar(ev.i); drawBar(ev.j); mark('swap', ev.i, ev.j);
      if (S.pivot === ev.i || S.pivot === ev.j) setPivot(-1);
      return S.arr[ev.i];
    case 'set': S.write++; drawBar(ev.i); mark('swap', ev.i); return S.arr[ev.i];
    case 'pivot': setPivot(ev.i); return S.arr[ev.i];
    case 'done': S.done.add(ev.i); S.bars[ev.i].classList.add('done'); if (S.pivot === ev.i) setPivot(-1); return null;
  }
  return null;
}

function step() {
  if (S.finished) return false;
  if (!S.gen) S.gen = S.algo.run(S.arr);
  const r = S.gen.next();
  if (r.done) { finish(); return false; }
  const tone = apply(r.value);
  updateStats();
  return tone;
}

function speedPlan() {
  const s = +$('speed').value; // 1..100
  const delay = Math.round(420 * Math.pow(1 - s / 100, 2.2));
  const perTick = s >= 96 ? 12 : s >= 90 ? 5 : s >= 82 ? 2 : 1;
  return { delay, perTick };
}

function tick() {
  if (!S.running) return;
  const { delay, perTick } = speedPlan();
  let tone = null;
  for (let k = 0; k < perTick && !S.finished; k++) { const t = step(); if (t !== false && t !== null) tone = t; }
  if (tone !== null && tone !== false) beep(tone);
  if (!S.finished) S.timer = setTimeout(tick, delay);
}

function finish() {
  S.finished = true;
  S.running = false;
  clearTimeout(S.timer);
  clearMarks(); setPivot(-1);
  // final sweep: every bar turns green, left to right
  S.bars.forEach((b, i) => setTimeout(() => { b.classList.add('done'); if (i % 4 === 0) beep(S.arr[i]); }, i * Math.max(4, 500 / S.bars.length)));
  setStatus('Sorted ✓');
  syncPlay();
}

function play() {
  if (S.finished) resetRun();
  S.running = true;
  setStatus('Sorting…');
  syncPlay();
  tick();
}
function pause() {
  S.running = false;
  clearTimeout(S.timer);
  setStatus('Paused');
  syncPlay();
}
function syncPlay() {
  const btn = $('play');
  btn.classList.toggle('pause', S.running);
  $('playIco').textContent = S.running ? '❚❚' : (S.finished ? '↺' : '▶');
  $('playTxt').textContent = S.running ? 'Pause' : (S.finished ? 'Replay' : 'Play');
  $('step').disabled = S.running || S.finished;
}

function resetRun() {
  S.running = false; S.finished = false;
  clearTimeout(S.timer);
  S.gen = null; S.marks = []; S.pivot = -1; S.done = new Set();
  S.cmp = S.swap = S.write = 0;
  S.arr = S.original.slice();
  build(); updateStats(); setStatus('Ready'); syncPlay();
}

function newArray() {
  S.original = makeArray(+$('size').value, $('preset').value);
  resetRun();
}

function selectAlgo(i) {
  S.algo = ALGOS[i];
  document.querySelectorAll('#algos button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  $('aName').textContent = S.algo.name;
  $('aText').textContent = S.algo.about;
  $('cBest').textContent = S.algo.best; $('cAvg').textContent = S.algo.avg;
  $('cWorst').textContent = S.algo.worst; $('cSpace').textContent = S.algo.space;
  $('cStable').textContent = S.algo.stable;
  history.replaceState(null, '', '#' + S.algo.id);
  resetRun();
}

// ---------- wiring ----------
$('algos').innerHTML = ALGOS.map((a) => `<button type="button" aria-pressed="false">${a.name.replace(' sort', '')}</button>`).join('');
document.querySelectorAll('#algos button').forEach((b, i) => b.addEventListener('click', () => selectAlgo(i)));
$('play').addEventListener('click', () => (S.running ? pause() : play()));
$('step').addEventListener('click', () => { if (!S.running) { const t = step(); if (typeof t === 'number') beep(t); if (!S.finished) setStatus('Stepping'); } });
$('reset').addEventListener('click', resetRun);
$('shuffle').addEventListener('click', newArray);
$('size').addEventListener('input', (e) => { $('sizeOut').textContent = e.target.value; newArray(); });
$('speed').addEventListener('input', (e) => { $('speedOut').textContent = e.target.value; });
$('preset').addEventListener('change', newArray);

document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea') && e.key !== ' ') return;
  if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); $('play').click(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); $('step').click(); }
  else if (e.key.toLowerCase() === 'n') newArray();
  else if (/^[1-6]$/.test(e.key)) selectAlgo(+e.key - 1);
});

const start = ALGOS.findIndex((a) => '#' + a.id === location.hash);
S.original = makeArray(+$('size').value, 'random');
selectAlgo(start >= 0 ? start : 0);
