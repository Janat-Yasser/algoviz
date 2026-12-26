// Copyright (c) 2026 Janat Yasser. All rights reserved.
/*
 * Draws the pictures of the README (docs/pictures/*.svg), each for wide screens and for phones.
 *
 *     cd docs/draw && npm install && node draw.mjs
 *
 * Nothing here is made up: the sorts and the searches are the app's own (public/js/algorithms), run on the inputs below.
 */
import { createRequire } from 'module';
import { Picture, font, g, rect, circle, path, line, width, n, random } from './kit.mjs';

const app = createRequire(import.meta.url);
const { generateSteps } = app('../../public/js/algorithms/sorting.js');
const { computeSearch } = app('../../public/js/algorithms/pathfinding.js');

font('h', 'space-grotesk', 700);
font('b', 'space-grotesk', 600);
font('t', 'space-grotesk', 400);

const WHITE = '#ffffff',
  INK = '#121317',
  GREY = '#5e626e',
  EDGE = '#dcdee4',
  N = 40;
const NAMES = {
  merge: 'Merge sort',
  quick: 'Quick sort',
  heap: 'Heap sort',
  insertion: 'Insertion sort',
  selection: 'Selection sort',
  bubble: 'Bubble sort',
};

// ---------- colour by size ----------

const STOPS = [
  [0, '#6a1fd0'],
  [0.17, '#2b4be0'],
  [0.34, '#0aa3d8'],
  [0.5, '#10b981'],
  [0.64, '#a2c01a'],
  [0.76, '#ffb000'],
  [0.88, '#ff6a1a'],
  [1, '#ee2a5b'],
];
const parts = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const color = (t) => {
  let k = 0;
  while (k < STOPS.length - 2 && t > STOPS[k + 1][0]) k++;
  const [a, ca] = STOPS[k],
    [b, cb] = STOPS[k + 1],
    u = Math.max(0, Math.min(1, (t - a) / (b - a))),
    to = parts(cb);
  return (
    '#' +
    parts(ca)
      .map((v, i) =>
        Math.round(v + (to[i] - v) * u)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

// ---------- a sort as a weave ----------

const shuffled = (seed) => {
  const r = random(seed),
    v = Array.from({ length: N }, (_, i) => i + 1);
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [v[i], v[j]] = [v[j], v[i]];
  }
  return v;
};
/** Forty numbers in order, except that four pairs of neighbours have changed places, like the app's "Nearly sorted". */
const nearly = (seed) => {
  const r = random(seed),
    v = Array.from({ length: N }, (_, i) => i + 1);
  for (let k = 0; k < N / 10; k++) {
    const i = Math.floor(r() * (N - 1));
    [v[i], v[i + 1]] = [v[i + 1], v[i]];
  }
  return v;
};

/** Where every number sits after each operation (a comparison or a swap, counted the way the app's race counts them). */
function run(algo, input) {
  const steps = generateSteps(input, algo),
    rows = [];
  let ops = 0;
  const note = (arr) => {
    const at = new Array(N).fill(-1);
    arr.forEach((v, i) => (at[v - 1] = i));
    const gone = at.flatMap((p, v) => (p < 0 ? [v] : []));
    if (gone.length > 1) return; // in the middle of a merge: wait until all numbers are back
    if (gone.length) at[gone[0]] = arr.findIndex((v, i) => arr.indexOf(v, i + 1) > 0); // insertion sort holds one number in its hand
    if (!rows.length || at.some((p, i) => p !== rows.at(-1).at[i])) rows.push({ ops, at });
  };
  for (const s of steps) {
    note(s.arr);
    if (s.comparing.length) ops++;
    if (s.swapping.length) ops++;
  }
  note(steps.at(-1).arr);
  return { algo, rows, ops };
}

/** One path per number. `along` maps operations to pixels, `across` maps positions; `down` makes time run downwards. */
function threads({ algo, rows }, { from, to, along, across, bend, down = false }) {
  const pt = (a, b) => (down ? `${n(b)} ${n(a)}` : `${n(a)} ${n(b)}`),
    before = algo === 'merge' ? bend * 3.4 : bend,
    after = algo === 'merge' ? 0.5 : bend * 0.6;
  return Array.from({ length: N }, (_, v) => {
    const moves = rows
      .slice(1)
      .flatMap((r, i) => (r.at[v] === rows[i].at[v] ? [] : [[along(r.ops), across(rows[i].at[v]), across(r.at[v])]]));
    let d = `M${pt(from, across(rows[0].at[v]))}`;
    moves.forEach(([x, a, b], i) => {
      const s = Math.max(x - before, i ? (moves[i - 1][0] + x) / 2 : from),
        e = Math.min(x + after, i < moves.length - 1 ? (moves[i + 1][0] + x) / 2 : to),
        m = (s + e) / 2;
      d += `L${pt(s, a)}C${pt(m, a)} ${pt(m, b)} ${pt(e, b)}`;
    });
    return d + `L${pt(to, across(rows.at(-1).at[v]))}`;
  });
}
/** Threads that pass over and under each other: each one first clears a little room for itself. */
let cloths = 0;
const cloth = (ds, size, gap) => {
  const id = `c${cloths++}`,
    one = (v, stroke, w) => `<use href="#${id}-${v}" stroke="${stroke}" stroke-width="${n(w)}"/>`;
  return (
    `<defs>${ds.map((d, v) => path(d, 'none', { id: `${id}-${v}`, strokeLinejoin: 'round' })).join('')}</defs>` +
    ds.map((_, v) => one(v, WHITE, size + gap) + one(v, color(v / (N - 1)), size)).join('')
  );
};

// ---------- watch an algorithm think ----------

function hero(phone) {
  const [w, h] = phone ? [640, 900] : [880, 530],
    heap = run('heap', shuffled(11));
  const p = new Picture(phone ? 'hero-phone' : 'hero', w, h, {
    bg: WHITE,
    radius: phone ? 34 : 26,
    title:
      'Watch an algorithm think. Forty coloured threads run across the page, out of order at first, crossing over and under each other in a regular pattern, until they lie in the order of the rainbow. Heap sort, putting 40 numbers in order. Each thread is one number.',
  });
  const body = [],
    [x0, x1, top, size, bend, thick, gap] = phone
      ? [20, 612, 330, 430, 10, 7.8, 3.6]
      : [34, 846, 164, 280, 13, 5.1, 2.5],
    cross = size / N;
  body.push(
    cloth(
      threads(heap, {
        from: -6,
        to: w + 6,
        along: (o) => x0 + (o / heap.ops) * (x1 - x0),
        across: (i) => top + cross * (i + 0.5),
        bend,
      }),
      thick,
      gap,
    ),
  );
  body.push(rect(0, top - 6, w, size + 12, WHITE, { class: 'cover' }));
  if (phone) {
    body.push(
      p.text('AlgoViz', 43, 74, 30, 'b', INK),
      p.lines(['Watch an', 'algorithm think.'], 40, 174, 78, 'h', INK, 82, { ls: -0.045 }),
    );
    body.push(
      p.lines(['Heap sort, putting 40 numbers in order.', 'Each thread is one number.'], 43, 814, 28, 't', GREY, 39),
    );
  } else {
    body.push(
      p.text('AlgoViz', 40, 48, 19, 'b', INK),
      p.text('Watch an algorithm think.', 36, 120, 68, 'h', INK, { ls: -0.045 }),
    );
    body.push(p.text('Heap sort, putting 40 numbers in order. Each thread is one number.', 40, 492, 18, 't', GREY));
  }
  p.css = `.cover{transform:translateX(${w}px);animation:cover 15s linear infinite}@keyframes cover{0%,44%{transform:translateX(${w}px)}44.1%{transform:none;opacity:0}47%{transform:none;opacity:1}49%{transform:none;opacity:1}92%,100%{transform:translateX(${w}px);opacity:1}}`;
  body.push(rect(0.75, 0.75, w - 1.5, h - 1.5, 'none', { rx: phone ? 33 : 25, stroke: EDGE, strokeWidth: 1.5 }));
  p.save(body);
}

// ---------- races ----------

/** Lanes on one scale: a lane is finished where its threads stop crossing. */
function race(name, phone, { title, sub, alt, input, small = false }) {
  const runs = Object.keys(NAMES)
      .map((a) => run(a, input))
      .sort((a, b) => a.ops - b.ops),
    most = runs.at(-1).ops,
    lane = small ? (phone ? 60 : 40) : phone ? 92 : 62,
    step = lane + (phone ? 74 : small ? 22 : 26);
  const head = phone ? 62 + title.length * 80 + sub.length * 38 : 158,
    [w, h] = phone ? [640, head + 62 + runs.length * step] : [880, head + runs.length * step + 16];
  const p = new Picture(phone ? `${name}-phone` : name, w, h, {
    bg: WHITE,
    radius: phone ? 34 : 26,
    title: `${alt} ${runs.map((r) => `${NAMES[r.algo]}: ${r.ops.toLocaleString('en')} operations`).join('. ')}.`,
  });
  const body = [],
    x0 = phone ? 20 : 188,
    x1 = phone ? 600 : 838,
    k = (x1 - x0) / most,
    cross = lane / N,
    top = (i) => (phone ? head + 62 + i * step : head + i * step);
  runs.forEach((r, i) =>
    body.push(
      cloth(
        threads(r, {
          from: phone ? -6 : x0 - 14,
          to: w + 6,
          along: (o) => x0 + o * k,
          across: (j) => top(i) + cross * (j + 0.5),
          bend: phone ? 7 : 6,
        }),
        cross * 0.74,
        cross * 0.3,
      ),
    ),
  );
  runs.forEach((r, i) => body.push(rect(x0 + r.ops * k, top(i) - 2, w, lane + 4, WHITE, { opacity: 0.74 }))); // done: only the pale result runs on
  const left = phone ? 0 : x0 - 14;
  body.push(rect(left, head - 10, w - left, h - head + 6, WHITE, { class: 'cover' }));
  // names, and the moment each lane is done
  runs.forEach((r, i) => {
    const x = x0 + r.ops * k,
      y = top(i),
      count = r.ops.toLocaleString('en');
    if (phone)
      body.push(
        p.text(NAMES[r.algo], 42, y - 16, 29, 'b', INK),
        p.text(count, 598, y - 16, 29, 'b', INK, { anchor: 'end' }),
      );
    else
      body.push(
        p.text(NAMES[r.algo], 40, y + lane / 2 - 1, 18, 'b', INK),
        p.text(count, 40, y + lane / 2 + 19, 16, 't', GREY),
      );
    body.push(line(`M${n(x)} ${n(y - (phone ? 5 : 6))}V${n(y + lane + (phone ? 5 : 6))}`, INK, phone ? 4 : 3));
  });
  body.push(
    phone
      ? p.lines(title, 40, 112, 68, 'h', INK, 76, { ls: -0.045 })
      : p.text(title.join(' '), 37, 96, 54, 'h', INK, { ls: -0.045 }),
  );
  body.push(
    phone
      ? p.lines(sub, 43, 112 + title.length * 76 - 24, 27, 't', GREY, 38)
      : p.text(sub.join(' '), 40, 128, 17, 't', GREY),
  );
  p.css = `.cover{transform:translateX(${w}px);animation:cover 15s linear infinite}@keyframes cover{0%,40%{transform:translateX(${w}px)}40.1%{transform:none;opacity:0}43%{transform:none;opacity:1}45%{transform:none;opacity:1}94%,100%{transform:translateX(${w}px);opacity:1}}`;
  body.push(rect(0.75, 0.75, w - 1.5, h - 1.5, 'none', { rx: phone ? 33 : 25, stroke: EDGE, strokeWidth: 1.5 }));
  p.save(body);
  return runs;
}

// ---------- four ways through a maze ----------

function maze(phone) {
  const ROWS = 16,
    COLS = 36,
    start = { r: 8, c: 3 },
    end = { r: 7, c: 32 };
  let x = 11 * 7919;
  const rand = () => (x = (x * 16807) % 2147483647) / 2147483647,
    walls = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => rand() < 0.3));
  walls[start.r][start.c] = walls[end.r][end.c] = false;
  const list = [
    ['bfs', 'Breadth-first', 'looks everywhere, one step further each time'],
    ['dijkstra', 'Dijkstra', 'the same, as every step costs the same'],
    ['astar', 'A*', 'leans towards the goal'],
    ['dfs', 'Depth-first', 'runs ahead, and gets lost'],
  ].map(([id, name, how]) => ({ id, name, how, ...computeSearch(id, walls, start, end, ROWS, COLS) }));
  const [w, h] = phone ? [640, 1868] : [880, 660];
  const p = new Picture(phone ? 'maze-phone' : 'maze', w, h, {
    bg: WHITE,
    radius: phone ? 34 : 26,
    title: `One maze, four searches. The same maze four times. The squares each search looked at are coloured in the order it reached them, from violet to red, and a black line marks the way it found. ${list.map((s) => `${s.name}: looked at ${s.visited} squares, found a way of ${s.path.length}`).join('. ')}.`,
  });
  const body = [],
    cell = phone ? 15.4 : 10.85,
    W = COLS * cell,
    H = ROWS * cell,
    dark = [],
    open = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      (walls[r][c] ? dark : open).push(
        `M${n(c * cell + 0.4)} ${n(r * cell + 0.4)}h${n(cell - 0.8)}v${n(cell - 0.8)}h${n(0.8 - cell)}z`,
      );
  p.extra = `<g id="maze">${path(open.join(''), '#eef0f4')}${path(dark.join(''), '#2a2d37')}</g>`;
  body.push(
    phone
      ? p.lines(['One maze,', 'four searches.'], 40, 116, 76, 'h', INK, 80, { ls: -0.045 })
      : p.text('One maze, four searches.', 37, 96, 54, 'h', INK, { ls: -0.045 }),
  );
  body.push(
    phone
      ? p.lines(['Coloured squares were looked at,', 'violet first and red last.'], 43, 244, 27, 't', GREY, 37)
      : p.text(
          'Coloured squares were looked at, violet first and red last. The black line is the way found.',
          40,
          128,
          17,
          't',
          GREY,
        ),
  );
  const groups = 10;
  p.css = Array.from(
    { length: groups + 1 },
    (_, i) =>
      `.s${i}{animation:s${i} 13s linear infinite}@keyframes s${i}{0%,42%{opacity:1}44%,${n(47 + i * 3.6)}%{opacity:0}${n(48.5 + i * 3.6)}%,100%{opacity:1}}`,
  ).join('');
  list.forEach((s, i) => {
    const x0 = phone ? 43 : 40 + (i % 2) * (W + 18),
      y0 = phone ? 322 + i * 386 : 166 + Math.floor(i / 2) * 250,
      seen = s.events.filter((e) => e.type === 'visit'),
      most = Math.max(...list.map((q) => q.visited));
    const waves = Array.from({ length: groups }, () => []);
    seen.forEach((e, k) =>
      waves[Math.min(groups - 1, Math.floor((k / most) * groups))].push(
        rect(e.c * cell + 0.4, e.r * cell + 0.4, cell - 0.8, cell - 0.8, color(k / most)),
      ),
    );
    const mid = (q) => `${n((q.c + 0.5) * cell)} ${n((q.r + 0.5) * cell)}`,
      last = Math.min(groups, Math.ceil((seen.length / most) * groups)),
      way = `M${mid(start)}` + s.path.map((q) => `L${mid(q)}`).join('');
    body.push(
      g(
        [
          '<use href="#maze"/>',
          ...waves.map((q, k) => (q.length ? g(q, { class: `s${k}` }) : '')),
          g(line(way, WHITE, cell * 0.62) + line(way, INK, cell * 0.34), { class: `s${last}` }),
          ...[start, end].map((q) =>
            circle((q.c + 0.5) * cell, (q.r + 0.5) * cell, cell * 0.62, INK, {
              stroke: WHITE,
              strokeWidth: cell * 0.18,
            }),
          ),
        ],
        { transform: `translate(${n(x0)} ${n(y0)})` },
      ),
    );
    const f = phone ? 29 : 18.5,
      ty = y0 + H + (phone ? 37 : 25),
      facts = `${s.visited} looked at, a way of ${s.path.length}`;
    body.push(
      p.text(s.name, x0, ty, f, 'b', INK),
      p.text(facts, x0 + W, ty, phone ? 25 : 16, 't', INK, { anchor: 'end' }),
      p.text(s.how, x0, ty + (phone ? 36 : 22), phone ? 24 : 15.5, 't', GREY),
    );
  });
  body.push(rect(0.75, 0.75, w - 1.5, h - 1.5, 'none', { rx: phone ? 33 : 25, stroke: EDGE, strokeWidth: 1.5 }));
  p.save(body);
}

for (const phone of [false, true]) {
  hero(phone);
  const lanes =
    'Six lanes of coloured threads, one for each sorting algorithm. A black line marks where a lane is finished, and from there on it is pale.';
  race('race', phone, {
    title: phone ? ['Six sorts,', 'one mess.'] : ['Six sorts, one mess.'],
    sub: phone
      ? ['The same 40 numbers in every lane.', 'The count: comparisons and swaps.']
      : ['The same 40 numbers in every lane. The count: comparisons and swaps until the black line.'],
    alt: `Six sorts, one mess. ${lanes} All start from the same 40 shuffled numbers.`,
    input: shuffled(11),
  });
  race('nearly', phone, {
    title: phone ? ['Almost sorted?', 'All change.'] : ['Almost sorted? All change.'],
    sub: phone
      ? ['The same race, but only a few', 'neighbours are in the wrong order.']
      : ['The same race, but now only a few neighbours are in the wrong order.'],
    alt: `Almost sorted? All change. ${lanes} This time only a few neighbours are in the wrong order.`,
    input: nearly(4),
    small: true,
  });
  maze(phone);
}
