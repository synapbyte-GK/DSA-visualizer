const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const num = id => { const v = $(id).value.trim(); return v === '' || isNaN(v) ? null : +v };

/* ===== Sorting algorithms as generators (each yield = one visual step) =====
   events: c=compared idx, p=pivot idx, k=1 comparison, w=1 swap/write, d=idx now sorted */
function* bubble(a) {
    const n = a.length;
    for (let i = 0; i < n - 1; i++) {
        let sw = false;
        for (let j = 0; j < n - i - 1; j++) { yield { c: [j, j + 1], k: 1 }; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; sw = true; yield { c: [j, j + 1], w: 1 } } }
        yield { d: [n - i - 1] }; if (!sw) break
    }
}
function* selection(a) {
    const n = a.length;
    for (let i = 0; i < n - 1; i++) {
        let m = i;
        for (let j = i + 1; j < n; j++) { yield { c: [j, m], k: 1 }; if (a[j] < a[m]) m = j }
        if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; yield { c: [i, m], w: 1 } } yield { d: [i] }
    }
}
function* insertion(a) {
    for (let i = 1; i < a.length; i++) {
        const key = a[i]; let j = i - 1;
        while (j >= 0) { yield { c: [j, j + 1], k: 1 }; if (a[j] <= key) break; a[j + 1] = a[j]; yield { c: [j, j + 1], w: 1 }; j-- }
        a[j + 1] = key; yield { c: [j + 1], w: 1 }
    }
}
function* merge(a, l = 0, r = a.length - 1) {
    if (l >= r) return; const m = (l + r) >> 1; yield* merge(a, l, m); yield* merge(a, m + 1, r);
    const L = a.slice(l, m + 1), R = a.slice(m + 1, r + 1); let i = 0, j = 0, k = l;
    while (i < L.length && j < R.length) { yield { c: [l + i, m + 1 + j], k: 1 }; a[k] = L[i] <= R[j] ? L[i++] : R[j++]; yield { c: [k], w: 1 }; k++ }
    while (i < L.length) { a[k] = L[i++]; yield { c: [k], w: 1 }; k++ }
    while (j < R.length) { a[k] = R[j++]; yield { c: [k], w: 1 }; k++ }
}
function* quick(a, lo = 0, hi = a.length - 1) {
    if (lo >= hi) { if (lo === hi) yield { d: [lo] }; return }
    const p = a[hi]; let i = lo - 1; yield { p: [hi] };
    for (let j = lo; j < hi; j++) { yield { c: [j], p: [hi], k: 1 }; if (a[j] < p) { i++;[a[i], a[j]] = [a[j], a[i]]; yield { c: [i, j], p: [hi], w: 1 } } }
    [a[i + 1], a[hi]] = [a[hi], a[i + 1]]; yield { c: [i + 1, hi], w: 1, d: [i + 1] };
    yield* quick(a, lo, i); yield* quick(a, i + 2, hi)
}
function* heap(a) {
    const n = a.length;
    function* sift(n, i) {
        while (true) {
            const l = 2 * i + 1, r = l + 1; let m = i;
            if (l < n) { yield { c: [l, m], k: 1 }; if (a[l] > a[m]) m = l }
            if (r < n) { yield { c: [r, m], k: 1 }; if (a[r] > a[m]) m = r }
            if (m === i) return;[a[i], a[m]] = [a[m], a[i]]; yield { c: [i, m], w: 1 }; i = m
        }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--)yield* sift(n, i);
    for (let e = n - 1; e > 0; e--) { [a[0], a[e]] = [a[e], a[0]]; yield { c: [0, e], w: 1, d: [e] }; yield* sift(e, 0) }
}
const ALG = { bubble, selection, insertion, merge, quick, heap };

const INFO = {
    bubble: ['Bubble Sort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'], selection: ['Selection Sort', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'No'],
    insertion: ['Insertion Sort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'], merge: ['Merge Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
    quick: ['Quick Sort', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'No'], heap: ['Heap Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'No']
};
const OTHER = [['Linear Search', 'O(1)', 'O(n)', 'O(n)', 'O(1)', '-'], ['Binary Search', 'O(1)', 'O(log n)', 'O(log n)', 'O(1)', '-'], ['Jump Search', 'O(1)', 'O(√n)', 'O(√n)', 'O(1)', '-'],
['Stack Push/Pop/Peek', 'O(1)', 'O(1)', 'O(1)', 'O(n)', '-'], ['Queue Enqueue/Dequeue', 'O(1)', 'O(1)', 'O(1)', 'O(n)', '-'],
['Linked List Insert Head', 'O(1)', 'O(1)', 'O(1)', 'O(1)', '-'], ['Linked List Search/Delete', 'O(1)', 'O(n)', 'O(n)', 'O(1)', '-']];
const PY = {
    bubble: `def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break`,
    selection: `def selection_sort(a):
    for i in range(len(a) - 1):
        m = i
        for j in range(i + 1, len(a)):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]`,
    insertion: `def insertion_sort(a):
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key`,
    merge: `def merge_sort(a):
    if len(a) <= 1: return a
    mid = len(a) // 2
    L, R = merge_sort(a[:mid]), merge_sort(a[mid:])
    out = []
    while L and R:
        out.append(L.pop(0) if L[0] <= R[0] else R.pop(0))
    return out + L + R`,
    quick: `def quick_sort(a, lo, hi):
    if lo < hi:
        pivot, i = a[hi], lo - 1
        for j in range(lo, hi):
            if a[j] < pivot:
                i += 1
                a[i], a[j] = a[j], a[i]
        a[i + 1], a[hi] = a[hi], a[i + 1]
        quick_sort(a, lo, i)
        quick_sort(a, i + 2, hi)`,
    heap: `import heapq
def heap_sort(a):
    heapq.heapify(a)          # build min-heap in O(n)
    return [heapq.heappop(a) for _ in range(len(a))]`,
    linear: `# Linear Search — O(n)
def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1`,
    binary: `# Binary Search — O(log n), array must be sorted
def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target: return mid
        elif arr[mid] < target: lo = mid + 1
        else: hi = mid - 1
    return -1`,
    jump: `# Jump Search — O(√n), array must be sorted
import math
def jump_search(arr, target):
    n = len(arr); step = int(math.sqrt(n)); prev = 0
    while arr[min(step, n) - 1] < target:
        prev, step = step, step + int(math.sqrt(n))
        if prev >= n: return -1
    for i in range(prev, min(step, n)):
        if arr[i] == target: return i
    return -1`};
const cls = s => /n²/.test(s) ? 'r' : /^O\(1\)$|^O\(log n\)$/.test(s) ? 'g' : 'a';

/* ===== UI ===== */
document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === t));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + t.dataset.tab));
    if (t.dataset.tab === 'sort') draw(arr);
});

/* ---- Sorting ---- */
let arr = [], running = false, paused = false, stepOnce = false, stopF = false, audio = null;
function draw(a, c = [], p = [], S = new Set()) {
    const cv = $('cv'), W = Math.max(300, cv.parentElement.clientWidth - 40), H = 280; cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), bw = W / a.length, mx = Math.max(...a, 1); x.textAlign = 'center'; x.font = '10px Fira Code';
    a.forEach((v, i) => {
        const h = v / mx * (H - 30), bx = i * bw + 1, by = H - h;
        const [f, s] = S.has(i) ? ['rgba(52,211,153,.6)', '#34d399'] : p.includes(i) ? ['rgba(244,114,182,.6)', '#f472b6'] : c.includes(i) ? ['rgba(251,191,36,.6)', '#fbbf24'] : ['rgba(124,58,237,.5)', 'rgba(124,58,237,.8)'];
        x.fillStyle = f; x.strokeStyle = s; x.beginPath(); if (x.roundRect) x.roundRect(bx, by, Math.max(bw - 2, 1), h, [3, 3, 0, 0]); else x.rect(bx, by, Math.max(bw - 2, 1), h); x.fill(); x.stroke();
        if (bw > 24) { x.fillStyle = '#94a3b8'; x.fillText(v, bx + bw / 2 - 1, by - 4) }
    });
}
function stats(t0, cmp, wr) { $('cmpV').textContent = cmp; $('wrV').textContent = wr; $('nV').textContent = arr.length; if (t0) $('tV').textContent = ((performance.now() - t0) / 1000).toFixed(1) }
function genArray() {
    const n = +$('size').value, k = $('preset').value; let a = Array.from({ length: n }, () => 20 + rnd(260));
    if (k === 'nearly') { a.sort((x, y) => x - y); for (let i = 0; i < Math.max(1, n / 10); i++) { const x = rnd(n), y = rnd(n);[a[x], a[y]] = [a[y], a[x]] } }
    else if (k === 'reverse') a.sort((x, y) => y - x); else if (k === 'few') a = a.map(() => [60, 140, 220][rnd(3)]);
    arr = a; stats(null, 0, 0); $('tV').textContent = '-'; $('sMsg').textContent = ''; draw(arr);
}
function showAlgo() {
    const k = $('algo').value, i = INFO[k];
    $('algoInfo').innerHTML = [['Best', i[1]], ['Average', i[2]], ['Worst', i[3]], ['Space', i[4]], ['Stable', i[5]]].map(x => `<span class="chip">${x[0]}: <b>${x[1]}</b></span>`).join('');
    $('sortCode').textContent = PY[k];
}
function lock(b) { ['algo', 'size', 'preset', 'custom', 'useCustom', 'btnSort', 'btnNew'].forEach(i => $(i).disabled = b); $('btnPause').disabled = $('btnStop').disabled = !b; setPause() }
function setPause() { $('btnPause').innerHTML = paused ? '<i class="fas fa-play"></i> Resume' : '<i class="fas fa-pause"></i> Pause' }
async function wait() {
    if (paused) { while (paused && !stepOnce && !stopF) await sleep(30); stepOnce = false; return }
    await sleep(Math.round(500 / Math.pow(1.8, +$('speed').value - 1)));
}
function beep(v) { try { audio = audio || new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 200 + v * 3; g.gain.value = .03; o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + .04) } catch (e) { } }
async function run(startPaused) {
    if (running) return; running = true; stopF = false; paused = !!startPaused; stepOnce = !!startPaused; lock(true);
    let cmp = 0, wr = 0; const a = [...arr], S = new Set(), g = ALG[$('algo').value](a), t0 = performance.now();
    for (let r = g.next(); !r.done; r = g.next()) {
        const e = r.value; if (e.k) cmp++; if (e.w) wr++; if (e.d) e.d.forEach(i => S.add(i));
        draw(a, e.c || [], e.p || [], S); stats(t0, cmp, wr);
        if (e.k && $('sound').checked) beep(a[(e.c || [0])[0]]);
        await wait(); if (stopF) break;
    }
    if (!stopF) { arr = a; draw(a, [], [], new Set(a.keys())); $('sMsg').textContent = '✅ Sorted in ' + cmp + ' comparisons' }
    else { draw(arr); $('sMsg').textContent = '⏹ Stopped' }
    stats(t0, cmp, wr); running = false; paused = false; lock(false);
}
$('btnSort').onclick = () => run(false);
$('btnPause').onclick = () => { paused = !paused; stepOnce = false; setPause() };
$('btnStep').onclick = () => { if (!running) run(true); else { paused = true; stepOnce = true; setPause() } };
$('btnStop').onclick = () => { stopF = true };
$('btnNew').onclick = genArray; $('preset').onchange = genArray; $('algo').onchange = showAlgo;
$('size').oninput = () => { if (!running) { $('nV').textContent = $('size').value; genArray() } };
$('useCustom').onclick = () => {
    const a = $('custom').value.split(/[\s,]+/).filter(Boolean).map(Number);
    if (a.length < 2 || a.length > 80 || a.some(v => isNaN(v) || v <= 0)) { $('sMsg').textContent = '⚠ Enter 2–80 positive numbers'; return }
    arr = a; $('size').value = a.length; stats(null, 0, 0); $('tV').textContent = '-'; $('sMsg').textContent = ''; draw(arr);
};
window.addEventListener('resize', () => { if (!running) draw(arr) });

/* ---- Searching ---- */
let sArr = [], sTok = 0; const smsg = t => $('sMsg2').textContent = t;
function renderS(o = {}) {
    const { c = [], f = [], lo = 0, hi = sArr.length - 1, tags = {} } = o;
    $('sVis').innerHTML = sArr.map((v, i) => `<div class="node ${i < lo || i > hi ? 'dim' : ''}"><div class="node-box ${f.includes(i) ? 'found' : c.includes(i) ? 'comparing' : ''}">${v}</div><div class="node-idx">[${i}]</div><div class="tag">${tags[i] || ''}</div></div>`).join('');
}
function genSearch() {
    sTok++; sArr = Array.from({ length: +$('sn').value }, () => 1 + rnd(99)); if ($('sSorted').checked) sArr.sort((x, y) => x - y);
    renderS(); smsg(''); $('sCode').textContent = PY[$('sAlgo').value];
}
async function search() {
    const t = num('sTarget'), alg = $('sAlgo').value, a = sArr, n = a.length;
    if (t === null) { smsg('Enter a target value'); return }
    if (alg !== 'linear' && !$('sSorted').checked) { smsg('⚠ ' + alg + ' search needs a sorted array — tick "Sorted array"'); return }
    const my = ++sTok, d = () => Math.max(60, 750 - $('sSpeed').value * 70); let steps = 0;
    const step = async (o, m) => { renderS(o); smsg(`Step ${++steps}: ${m}`); await sleep(d()); return my === sTok };
    const done = (i) => { renderS({ f: [i] }); smsg(i >= 0 ? `✅ Found ${t} at index [${i}] in ${steps} steps` : `❌ ${t} not found (${steps} steps)`) };
    $('sCode').textContent = PY[alg];
    if (alg === 'linear') {
        for (let i = 0; i < n; i++) { if (!await step({ c: [i] }, `arr[${i}] = ${a[i]} vs ${t}`)) return; if (a[i] === t) return done(i) }
        return done(-1);
    }
    if (alg === 'binary') {
        let lo = 0, hi = n - 1;
        while (lo <= hi) {
            const m = (lo + hi) >> 1;
            if (!await step({ c: [m], lo, hi, tags: { [lo]: 'lo', [hi]: 'hi', [m]: 'mid' } }, `mid=${m}, arr[mid]=${a[m]}`)) return;
            if (a[m] === t) return done(m); if (a[m] < t) lo = m + 1; else hi = m - 1
        }
        return done(-1);
    }
    const s = Math.max(1, Math.floor(Math.sqrt(n))); let prev = 0, jump = s;
    while (a[Math.min(jump, n) - 1] < t) {
        if (!await step({ c: [Math.min(jump, n) - 1], tags: { [prev]: 'prev' } }, `jump to index ${Math.min(jump, n) - 1} (value ${a[Math.min(jump, n) - 1]} < ${t})`)) return;
        prev = jump; jump += s; if (prev >= n) return done(-1);
    }
    const end = Math.min(jump, n) - 1;
    for (let i = prev; i <= end; i++) { if (!await step({ c: [i], lo: prev, hi: end }, `linear scan arr[${i}] = ${a[i]}`)) return; if (a[i] === t) return done(i); if (a[i] > t) break }
    done(-1);
}
$('sGo').onclick = search; $('sNew').onclick = genSearch; $('sn').onchange = genSearch; $('sSorted').onchange = genSearch; $('sAlgo').onchange = genSearch;
$('sRand').onclick = () => { $('sTarget').value = sArr[rnd(sArr.length)] };

/* ---- Stack ---- */
let stack = [], brTok = 0; const stm = t => $('stMsg').textContent = t;
function renderStack() {
    $('stVis').innerHTML = stack.length ? stack.map((v, i) => {
        const top = i === stack.length - 1;
        return `<div class="node-box" style="${top ? 'border-color:#f472b6;color:#f472b6;background:rgba(244,114,182,.15)' : ''}">${v}${top ? '<span style="font-size:.55rem">TOP</span>' : ''}</div>`
    }).reverse().join('') : '<div class="empty">Stack is empty</div>';
}
$('stPush').onclick = () => {
    brTok++; const v = num('stIn'); if (v === null) return stm('Enter a value');
    if (stack.length >= +$('stCap').value) return stm('⚠ Stack overflow!');
    stack.push(v); renderStack(); stm(`Pushed ${v} → size ${stack.length}`); $('stIn').value = ''
};
$('stPop').onclick = () => { brTok++; if (!stack.length) return stm('⚠ Stack underflow!'); const v = stack.pop(); renderStack(); stm(`Popped ${v} → size ${stack.length}`) };
$('stPeek').onclick = () => stm(stack.length ? `Peek → ${stack[stack.length - 1]}` : 'Stack is empty (isEmpty = true)');
$('stClr').onclick = () => { brTok++; stack = []; renderStack(); stm('Stack cleared') };
$('brGo').onclick = async () => {
    const s = $('brIn').value, pairs = { ')': '(', ']': '[', '}': '{' }, my = ++brTok; stack = []; renderStack();
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if ('([{'.includes(ch)) stack.push(ch);
        else if (pairs[ch]) { if (stack.pop() !== pairs[ch]) { renderStack(); return stm(`❌ Mismatch at position ${i} ('${ch}')`) } }
        else continue;
        renderStack(); stm(`Read '${ch}' at ${i}`); await sleep(450); if (my !== brTok) return
    }
    stm(stack.length ? '❌ Unclosed brackets remain' : '✅ Balanced!');
};

/* ---- Queue ---- */
let queue = []; const qm = t => $('qMsg').textContent = t;
function renderQueue() {
    $('qVis').innerHTML = queue.length ? queue.map((v, i) => {
        const f = i === 0, r = i === queue.length - 1;
        return `<div style="display:flex;align-items:center;gap:.3rem"><div class="node-box" style="${f ? 'border-color:#06b6d4;color:#06b6d4;background:rgba(6,182,212,.15)' : r ? 'border-color:#f472b6;color:#f472b6;background:rgba(244,114,182,.15)' : ''}">${v}<span style="font-size:.5rem">${f ? 'FRONT' : r ? 'REAR' : ''}</span></div>${i < queue.length - 1 ? '<i class="fas fa-arrow-right" style="color:var(--a2);font-size:.7rem"></i>' : ''}</div>`
    }).join('') : '<div class="empty">Queue is empty</div>';
}
$('qAdd').onclick = () => {
    const v = num('qIn'); if (v === null) return qm('Enter a value'); if (queue.length >= 8) return qm('⚠ Queue is full!');
    queue.push(v); renderQueue(); qm(`Enqueued ${v} → size ${queue.length}`); $('qIn').value = ''
};
$('qDel').onclick = () => { if (!queue.length) return qm('⚠ Queue is empty!'); const v = queue.shift(); renderQueue(); qm(`Dequeued ${v} → size ${queue.length}`) };
$('qPeek').onclick = () => qm(queue.length ? `Front → ${queue[0]}` : 'Queue is empty');
$('qClr').onclick = () => { queue = []; renderQueue(); qm('Queue cleared') };

/* ---- Linked list ---- */
let ll = [10, 20, 30], lTok = 0; const lm = t => $('llMsg').textContent = t;
function renderLL(hl = {}) {
    $('llVis').innerHTML = '<div class="head">HEAD</div><div class="arrow">→</div>' + ll.map((v, i) => `<div class="llnode"><div class="node-box ${hl.f === i ? 'found' : hl.c === i ? 'comparing' : ''}">${v}</div><div class="node-idx">[${i}]</div></div><div class="arrow">→</div>`).join('') + '<div class="null">NULL</div>';
}
const llOk = () => { if (ll.length >= 10) { lm('⚠ List limited to 10 nodes'); return false } return true };
function llAdd(pos, v) { lTok++; ll.splice(pos, 0, v); renderLL({ f: pos }); $('llIn').value = '' }
$('llHead').onclick = () => { const v = num('llIn'); if (v === null) return lm('Enter a value'); if (!llOk()) return; llAdd(0, v); lm(`Inserted ${v} at head — O(1)`) };
$('llTail').onclick = () => { const v = num('llIn'); if (v === null) return lm('Enter a value'); if (!llOk()) return; llAdd(ll.length, v); lm(`Inserted ${v} at tail — O(n) traversal`) };
$('llAt').onclick = () => {
    const v = num('llIn'), i = num('llIdx'); if (v === null || i === null) return lm('Enter value and index');
    if (i < 0 || i > ll.length) return lm(`Index must be 0–${ll.length}`); if (!llOk()) return; llAdd(i, v); lm(`Inserted ${v} at index ${i}`)
};
async function llTraverse(v) {
    const my = ++lTok;
    for (let i = 0; i < ll.length; i++) { renderLL({ c: i }); lm(`Visiting node [${i}] = ${ll[i]}`); await sleep(420); if (my !== lTok) return -2; if (ll[i] === v) return i }
    return -1;
}
$('llDel').onclick = async () => {
    const v = num('llIn'); if (v === null) return lm('Enter a value to delete');
    const i = await llTraverse(v); if (i === -2) return;
    if (i < 0) { renderLL(); return lm(`${v} not found`) }
    ll.splice(i, 1); renderLL(); lm(`Deleted ${v} from index ${i}`); $('llIn').value = ''
};
$('llFind').onclick = async () => {
    const v = num('llIn'); if (v === null) return lm('Enter a value to search');
    const i = await llTraverse(v); if (i === -2) return; if (i < 0) { renderLL(); return lm(`❌ ${v} not found`) } renderLL({ f: i }); lm(`✅ Found ${v} at index [${i}]`)
};
$('llRev').onclick = () => { lTok++; ll.reverse(); renderLL(); lm('List reversed — O(n), pointers flipped in place') };
$('llClr').onclick = () => { lTok++; ll = []; renderLL(); lm('List cleared') };

/* ---- Benchmark ---- */
$('bBtn').onclick = async () => {
    const n = +$('bn').value, k = $('bk').value; let base = Array.from({ length: n }, () => rnd(10000));
    if (k === 'sorted') base.sort((x, y) => x - y); else if (k === 'reverse') base.sort((x, y) => y - x);
    $('bBtn').disabled = true; const res = [];
    for (const key of Object.keys(ALG)) {
        $('bMsg').textContent = 'Running ' + INFO[key][0] + '...'; await sleep(30);
        const a = [...base]; let c = 0, w = 0; const t = performance.now();
        for (const e of ALG[key](a)) { if (e.k) c++; if (e.w) w++ }
        res.push({ name: INFO[key][0], c, w, ms: performance.now() - t, ok: a.every((v, i) => !i || a[i - 1] <= v) });
    }
    const mx = Math.max(...res.map(r => r.c), 1), best = Math.min(...res.map(r => r.c));
    $('bOut').innerHTML = `<table class="bt"><thead><tr><th>Algorithm</th><th style="width:38%">Comparisons</th><th>Swaps/Writes</th><th>Time (ms)</th><th>OK</th></tr></thead><tbody>` +
        res.map(r => `<tr class="${r.c === best ? 'best' : ''}"><td>${r.name}</td><td>${r.c.toLocaleString()}<div class="bb" style="width:${Math.max(2, r.c / mx * 100)}%"></div></td><td>${r.w.toLocaleString()}</td><td>${r.ms.toFixed(1)}</td><td>${r.ok ? '✅' : '❌'}</td></tr>`).join('') + '</tbody></table>';
    $('bMsg').textContent = `Done — n=${n}, ${k} data (time includes generator overhead; compare relatively)`; $('bBtn').disabled = false;
};

/* ---- Init ---- */
$('cxBody').innerHTML = [...Object.values(INFO), ...OTHER].map(r => `<tr><td>${r[0]}</td>${[1, 2, 3, 4].map(i => `<td class="${cls(r[i])}">${r[i]}</td>`).join('')}<td>${r[5]}</td></tr>`).join('');
showAlgo(); genArray(); genSearch(); renderStack(); renderQueue(); renderLL();
