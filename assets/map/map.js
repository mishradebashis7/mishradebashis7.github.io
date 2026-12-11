/* =========================================================
   Debashis.AI: The Enchanted Map
   1. Dive into the open book on the desk photo.
   2. An ornate folded parchment cover appears; tap it and it
      unfolds like a real map.
   3. Ink draws real outlines of India and Italy with the places
      of Debashis's journey, from Sishu Mandir in Dhanupali to
      Ca' Foscari in Venice.
   4. Click a place (or use the arrow keys): inked footprints walk
      there with a "You" trail behind, the camera zooms in, a
      scroll unrolls with real content read from the page, the fog
      lifts and a wax seal is earned. All seals open a letter.
   ========================================================= */
(function () {
  'use strict';
  if (window.DebMap) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia('(hover: none)').matches;
  var EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
  var EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1600, H = 1000;
  var HERO_IMG = 'assets/img/BGimage.jpg';
  var BOOK = { x: 0.305, y: 0.654, w: 0.26 };
  var EMAIL = 'mishradebashis727@gmail.com';

  (function loadFonts() {
    if (document.getElementById('map-fonts')) return;
    var l = document.createElement('link');
    l.id = 'map-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&family=IM+Fell+English:ital@0;1&family=Pinyon+Script&display=swap';
    document.head.appendChild(l);
  })();

  // ---------- helpers ----------
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sv(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function txt(root, sel) { var n = root.querySelector(sel); return n ? clean(n.textContent) : ''; }
  function anim(node, frames, opts) {
    if (reduce) opts = Object.assign({}, opts, { duration: Math.min(opts.duration || 0, 200), delay: 0, easing: 'linear' });
    return node.animate(frames, Object.assign({ fill: 'forwards' }, opts)).finished.catch(function () {});
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 50) : ms); }); }
  function seeded(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  var ORN = '<svg viewBox="0 0 220 14" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M2 7h80M138 7h80"/><path d="M110 1l6 6-6 6-6-6z"/><circle cx="92" cy="7" r="2"/><circle cx="128" cy="7" r="2"/></svg>';

  // ---------- real geography (longitude, latitude) ----------
  // India and Italy are drawn side by side, each at its own scale ("not to scale" on the map).
  function inIndia(p) { return [40 + (p[0] - 68) * 24.75, 125 + (37.5 - p[1]) * 26.7]; }
  function inItaly(p) { return [930 + (p[0] - 6.5) * 52, 150 + (47.2 - p[1]) * 70]; }

  var INDIA = [[68.4, 23.6], [68.8, 24.3], [69.6, 24.3], [70.6, 25.0], [70.1, 25.7], [69.5, 26.6], [70.3, 27.8], [71.2, 28.0], [72.3, 28.9], [73.3, 29.9], [73.9, 30.4], [74.6, 31.1], [74.6, 32.0], [75.2, 32.4], [74.6, 32.8], [74.0, 33.4], [73.8, 34.3], [74.3, 35.0], [74.0, 35.6], [74.6, 36.3], [75.4, 36.9], [76.2, 36.4], [77.0, 35.6], [78.0, 35.5], [79.0, 35.9], [80.3, 35.4], [79.6, 34.4], [79.0, 33.0], [78.8, 32.4], [79.0, 31.4], [80.2, 30.6], [80.9, 30.2], [80.1, 28.9], [81.1, 28.4], [82.5, 27.5], [84.0, 27.4], [85.2, 26.7], [86.7, 26.4], [88.1, 26.4], [88.2, 27.2], [88.8, 27.9], [88.9, 27.3], [89.6, 26.8], [91.5, 26.8], [92.1, 26.9], [92.0, 27.8], [93.5, 28.8], [95.0, 29.2], [96.2, 29.4], [97.4, 28.2], [97.0, 27.4], [96.0, 27.3], [95.2, 26.6], [94.6, 25.4], [94.2, 23.9], [93.4, 23.4], [93.3, 22.0], [92.7, 21.9], [92.3, 22.8], [92.0, 23.6], [91.3, 23.1], [91.5, 24.1], [92.2, 25.1], [90.0, 25.2], [89.8, 25.9], [88.6, 26.3], [88.1, 25.7], [88.6, 24.3], [88.8, 23.2], [89.0, 22.0], [88.2, 21.6], [87.5, 21.6], [87.0, 21.4], [86.6, 20.4], [85.8, 19.75], [85.1, 19.4], [84.7, 19.1], [84.1, 18.4], [83.3, 17.7], [82.3, 16.9], [81.6, 16.3], [81.1, 15.9], [80.3, 15.4], [80.1, 14.5], [80.3, 13.3], [80.2, 12.5], [79.85, 11.6], [79.85, 10.3], [79.3, 10.3], [78.9, 9.5], [78.2, 8.9], [77.55, 8.1], [77.0, 8.4], [76.6, 8.9], [76.25, 9.9], [75.8, 11.3], [75.2, 12.2], [74.8, 12.9], [74.4, 14.0], [73.9, 15.2], [73.4, 16.4], [73.1, 17.6], [72.85, 18.9], [72.8, 19.9], [72.9, 20.8], [72.6, 21.7], [72.5, 22.3], [72.2, 21.7], [71.6, 21.1], [70.9, 20.7], [70.2, 21.0], [69.6, 21.6], [69.0, 22.35], [69.7, 22.45], [70.3, 22.6], [70.5, 22.95], [69.7, 22.9], [68.9, 22.9], [68.5, 23.2]];
  var SRI_LANKA = [[79.9, 9.8], [80.3, 9.8], [81.2, 8.6], [81.9, 7.4], [81.6, 6.4], [80.6, 5.95], [80.0, 6.6], [79.8, 7.8], [79.85, 9.0]];
  var ITALY = [[7.53, 43.78], [8.0, 43.88], [8.4, 44.2], [8.75, 44.42], [9.2, 44.32], [9.85, 44.06], [10.2, 43.9], [10.3, 43.5], [10.5, 42.95], [11.1, 42.4], [11.8, 42.1], [12.25, 41.75], [12.9, 41.3], [13.6, 41.25], [14.0, 40.95], [14.3, 40.8], [14.45, 40.62], [14.75, 40.68], [15.0, 40.4], [15.6, 40.05], [15.8, 39.55], [16.1, 38.95], [15.9, 38.65], [15.65, 38.25], [15.65, 37.95], [16.05, 37.92], [16.55, 38.4], [17.1, 38.9], [17.15, 39.4], [16.6, 39.8], [16.85, 40.4], [17.3, 40.45], [17.9, 40.25], [18.35, 39.8], [18.5, 40.15], [18.0, 40.65], [17.2, 41.0], [16.6, 41.25], [15.9, 41.6], [16.2, 41.9], [15.6, 41.95], [14.9, 42.05], [14.2, 42.45], [13.85, 42.95], [13.6, 43.55], [12.6, 44.1], [12.3, 44.6], [12.5, 44.95], [12.25, 45.25], [12.4, 45.5], [13.0, 45.65], [13.65, 45.75], [13.7, 46.05], [13.5, 46.4], [13.7, 46.5], [12.4, 46.7], [12.1, 47.0], [11.0, 46.8], [10.45, 46.55], [10.2, 46.25], [9.3, 46.5], [9.0, 45.85], [8.6, 46.1], [8.4, 46.45], [7.9, 46.0], [7.0, 45.9], [6.8, 45.7], [7.1, 45.2], [6.65, 45.0], [7.0, 44.25], [7.55, 44.15]];
  var SICILY = [[15.65, 38.27], [15.2, 37.6], [15.1, 37.3], [15.3, 37.05], [15.1, 36.65], [14.5, 36.75], [14.1, 37.1], [13.4, 37.25], [12.6, 37.6], [12.45, 37.85], [12.55, 38.1], [13.1, 38.2], [13.4, 38.2], [14.0, 38.03], [14.8, 38.15], [15.25, 38.3]];
  var SARDINIA = [[9.2, 41.25], [9.6, 41.0], [9.75, 40.5], [9.65, 39.95], [9.6, 39.2], [9.05, 39.2], [8.6, 38.9], [8.4, 39.2], [8.45, 39.75], [8.5, 40.3], [8.2, 40.6], [8.15, 40.95], [8.6, 40.95], [8.9, 41.15]];

  // ---------- the places of the journey ----------
  // pin = where the travellers stand; at = where the drawing and its name sit (linked by a fine line)
  var ICONS = {
    sishu: [['s', 'M-22 18V-4L0-20L22-4V18Z'], ['s', 'M-4-20V-30H4V-20'], ['l', 'M-6-30L0-36L6-30'], ['s', 'M-5 18V6H5V18'], ['s', 'M-16 0h7v7h-7z'], ['s', 'M9 0h7v7h-7z']],
    jnv: [['s', 'M-32 18V-8H32V18Z'], ['s', 'M-36-8L0-22L36-8Z'], ['s', 'M-6 18V4H6V18'], ['l', 'M-26-1h8M-14-1h6M8-1h6M18-1h8M-26 8h8M18 8h8'], ['l', 'M26-14V-38M26-38l12 4-12 4']],
    super30: [['s', 'M-30 12Q-15 2 0 12Q15 2 30 12V-12Q15-22 0-12Q-15-22-30-12Z'], ['l', 'M0-12V12M-24-6Q-12-12-4-6M-24 0Q-12-6-4 0M4-6Q12-12 24-6M4 0Q12-6 24 0'], ['l', 'M18-16L24-34M16-36h16l-4 8h-8z']],
    iter: [['s', 'M-34 18H34V12H-34Z'], ['s', 'M-32-8L0-28L32-8Z'], ['s', 'M-32-8H32V-3H-32Z'], ['l', 'M-24-3V12M-12-3V12M0-3V12M12-3V12M24-3V12'], ['l', 'M-6-14a6 4 0 0 0 12 0']],
    kanpur: [['s', 'M-32 18V4A32 28 0 0 1 32 4V18Z'], ['s', 'M-13 18V6H13V18'], ['l', 'M-13 10H13M-13 14H13M-24 4A24 20 0 0 1 24 4'], ['s', 'M-9-34L13-29L-9-23L-4-29Z'], ['l', 'M-2-29L-6-37M-2-29L-6-21']],
    noida: [['s', 'M-13 20V-28H13V20Z'], ['s', 'M-24 20V-6H-13V20Z'], ['s', 'M13 20V-2H24V20Z'], ['l', 'M-8-21h5M3-21h5M-8-13h5M3-13h5M-8-5h5M3-5h5M-8 3h5M3 3h5M-8 11h5M3 11h5'], ['l', 'M0-28V-42M-4-37L0-42L4-37']],
    venice: [['s', 'M-34 4Q0-30 34 4V10H-34Z'], ['l', 'M-20 10Q0-12 20 10'], ['s', 'M-26 18Q0 27 26 18L31 12Q0 21-31 14Z'], ['l', 'M12 14V-6M8-6h8M12-6l-16 26'], ['l', 'M-36 25q6-4 12 0t12 0t12 0t12 0t12 0t12 0']],
    arena: [['s', 'M-32 18V-6Q0-26 32-6V18Z'], ['l', 'M-32 1Q0-17 32 1M-32 9Q0-8 32 9'], ['l', 'M-24 18v-5a3 3 0 0 1 6 0v5M-10 18v-6a3 3 0 0 1 6 0v6M4 18v-6a3 3 0 0 1 6 0v6M18 18v-5a3 3 0 0 1 6 0v5'], ['l', 'M0-16V-34L12-31L0-28']],
    archive: [['s', 'M-28 18H24V10H-28Z'], ['s', 'M-24 10H20V2H-24Z'], ['s', 'M-26 2H18V-6H-26Z'], ['s', 'M6-6V-32H15V-6Z'], ['s', 'M17-6V-28H25V-6Z'], ['l', 'M-28-12Q-30-34-12-36'], ['l', 'M-12-36Q-18-30-28-12']],
    post: [['s', 'M-26 18V-8H26V18Z'], ['s', 'M-31-8L0-27L31-8Z'], ['s', 'M-13-2H13V13H-13Z'], ['l', 'M-13-2L0 7L13-2'], ['l', 'M22-8V-22h8'], ['s', 'M22-22h10v6H22Z']]
  };

  var PLACES = [
    { id: 'sishu', name: 'Sishu Mandir', sub: 'Dhanupali, Sambalpur', year: 'KG – Class 5', pin: [428, 545], at: [300, 498], seal: 'S',
      lead: 'Where it all began, in my home town of Sambalpur.', build: buildSishu },
    { id: 'jnv', name: 'JNV Sambalpur', sub: 'Class 6 – 12', year: '2009 – 2016', pin: [446, 566], at: [330, 660], seal: 'J',
      lead: 'Seven years at a residential school that taught me independence.', build: buildJnv },
    { id: 'super30', name: 'OMC Super 30', sub: 'Bhubaneswar', year: '2016 – 2017', pin: [474, 579], at: [615, 482], seal: 'O',
      lead: 'One focused year preparing for the engineering entrance exams.', build: buildSuper30 },
    { id: 'iter', name: 'ITER, SOA University', sub: 'Bhubaneswar', year: '2017 – 2021', pin: [490, 597], at: [628, 652], seal: 'I',
      lead: 'Four years of computer science, a first ML internship and a final-year ML app.', build: buildIter },
    { id: 'kanpur', name: 'IIT Kanpur', sub: 'UAV research', year: 'Summer 2019', pin: [345, 420], at: [450, 322], seal: 'K',
      lead: 'Teaching drones to find their own way.', build: function () { return timeline('#experience', 'Research'); } },
    { id: 'noida', name: 'DXC Technology', sub: 'Noida office', year: '2021 – 2024', pin: [272, 364], at: [168, 288], seal: 'N',
      lead: 'Three years of production code, working from home in Sambalpur.', build: buildNoida },
    { id: 'venice', name: 'Venice', sub: 'Ca’ Foscari University', year: 'Dec 2024 → now', pin: [1233, 273], at: [1372, 228], seal: 'V',
      lead: 'A new chapter in AI and data engineering, by the canals.', build: buildVenice },
    { id: 'arena', name: 'Hackathon Isle', sub: 'my projects', year: '2025 – 2026', pin: [1212, 652], at: [1212, 652], seal: 'H', island: 7,
      lead: 'Where ideas get built against the clock.', build: buildProjects },
    { id: 'archive', name: 'Skills Archive', sub: 'tools & certificates', year: 'always growing', pin: [1490, 838], at: [1490, 838], seal: 'A', island: 13,
      lead: 'Every tool I have learned to wield.', build: buildSkills },
    { id: 'post', name: 'Post Office', sub: 'get in touch', year: 'your move', pin: [1468, 478], at: [1468, 478], seal: 'P', island: 21,
      lead: 'Every good map ends with an invitation.', build: buildContact }
  ];
  var BY = {}; PLACES.forEach(function (p) { BY[p.id] = p; });
  var ORDER = PLACES.map(function (p) { return p.id; });

  // routes between pins: one control point = curve, two = long arc; true = by plane
  var EDGES = [
    ['sishu', 'jnv', [[448, 548]]],
    ['jnv', 'super30', [[462, 584]]],
    ['super30', 'iter', [[494, 580]]],
    ['iter', 'kanpur', [[440, 470]]],
    ['kanpur', 'noida', [[300, 400]]],
    ['noida', 'venice', [[600, 230], [950, 170]], true],
    ['venice', 'arena', [[1290, 460]]],
    ['venice', 'post', [[1400, 330]]],
    ['arena', 'post', [[1350, 560]]],
    ['arena', 'archive', [[1330, 800]]],
    ['post', 'archive', [[1545, 650]]]
  ];

  function bez(p0, cs, p1, t) {
    var u = 1 - t;
    if (cs.length === 1) {
      var c = cs[0];
      return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
    }
    var a = cs[0], b = cs[1];
    return [u * u * u * p0[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * p1[0],
            u * u * u * p0[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * p1[1]];
  }
  function edgeD(e) {
    var a = BY[e[0]].pin, b = BY[e[1]].pin, cs = e[2];
    return cs.length === 1
      ? 'M' + a[0] + ' ' + a[1] + 'Q' + cs[0][0] + ' ' + cs[0][1] + ' ' + b[0] + ' ' + b[1]
      : 'M' + a[0] + ' ' + a[1] + 'C' + cs[0][0] + ' ' + cs[0][1] + ' ' + cs[1][0] + ' ' + cs[1][1] + ' ' + b[0] + ' ' + b[1];
  }
  function sampleEdge(e, from) {
    var a = BY[e[0]].pin, b = BY[e[1]].pin, pts = [], n = e[3] ? 90 : 40;
    for (var i = 0; i <= n; i++) { var p = bez(a, e[2], b, i / n); pts.push({ x: p[0], y: p[1], flight: !!e[3] }); }
    if (from !== e[0]) pts.reverse();
    return pts;
  }
  var ADJ = {};
  EDGES.forEach(function (e) { (ADJ[e[0]] = ADJ[e[0]] || []).push(e[1]); (ADJ[e[1]] = ADJ[e[1]] || []).push(e[0]); });
  function findEdge(a, b) { for (var i = 0; i < EDGES.length; i++) { var e = EDGES[i]; if ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) return e; } }
  function edgeLen(e) { var p = sampleEdge(e, e[0]), L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); return e[3] ? L * 0.35 : L; }
  function route(from, to) {
    var dist = {}, prev = {}, left = ORDER.slice();
    ORDER.forEach(function (id) { dist[id] = Infinity; });
    dist[from] = 0;
    while (left.length) {
      left.sort(function (a, b) { return dist[a] - dist[b]; });
      var u = left.shift();
      if (u === to) break;
      (ADJ[u] || []).forEach(function (v) { var d = dist[u] + edgeLen(findEdge(u, v)); if (d < dist[v]) { dist[v] = d; prev[v] = u; } });
    }
    var path = [to];
    while (path[0] !== from) path.unshift(prev[path[0]]);
    return path;
  }

  // ---------- what each place says (read from the page where possible) ----------
  function link(href, label) { var a = el('a', null, label); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } return a; }
  function entry(title, meta) {
    var d = el('div', 'lp-entry');
    if (title) d.appendChild(el('h4', null, title));
    if (meta) d.appendChild(el('div', 'lp-meta', meta));
    return d;
  }
  function para(d, s) { d.appendChild(el('p', null, s)); return d; }
  function timeline(sectionSel, match) {
    var f = document.createDocumentFragment();
    document.querySelectorAll(sectionSel + ' .timeline-item').forEach(function (item) {
      if (match && txt(item, 'h5').toLowerCase().indexOf(match.toLowerCase()) === -1) return;
      var d = entry(txt(item, 'h5'), txt(item, '.timeline-date'));
      var lis = item.querySelectorAll('.timeline-content li');
      if (lis.length) {
        var ul = el('ul');
        lis.forEach(function (li) { ul.appendChild(el('li', null, clean(li.textContent))); });
        d.appendChild(ul);
      } else {
        var p = item.querySelector('.timeline-content p');
        if (p) d.appendChild(el('p', null, clean(p.textContent)));
      }
      f.appendChild(d);
    });
    return f;
  }
  function frag() { return document.createDocumentFragment(); }
  function buildSishu() {
    var f = frag();
    f.appendChild(para(entry('Kindergarten to Class 5', 'Sishu Mandir, Dhanupali · Sambalpur, Odisha'),
      'My first classrooms, in my home town of Sambalpur, Odisha.'));
    return f;
  }
  function buildJnv() {
    var f = frag();
    f.appendChild(para(entry('Class 6 to Class 12', 'Jawahar Navodaya Vidyalaya (JNV), Sambalpur · 2009 – 2016'),
      'Seven years at a residential school, finishing in the science stream: Physics, Chemistry, Maths, Biology and English (A-level equivalent).'));
    return f;
  }
  function buildSuper30() {
    var f = frag();
    f.appendChild(para(entry('Engineering entrance preparation', 'OMC Super 30, Bhubaneswar · 2016 – 2017'),
      'A full year of focused preparation for the engineering entrance exams, which led me to ITER.'));
    return f;
  }
  function buildIter() {
    var f = timeline('#education', 'B.Tech');
    f.appendChild(timeline('#experience', 'Machine Learning'));
    f.appendChild(para(entry('2020: back home', 'Sambalpur'), 'When the pandemic arrived in 2020, I came back home to Sambalpur.'));
    return f;
  }
  function buildNoida() {
    var f = timeline('#experience', 'Analyst');
    f.appendChild(para(entry('Remote from Sambalpur', 'DXC Technology, Noida office'), 'I joined the Noida office remotely and worked from home in Sambalpur.'));
    return f;
  }
  function buildVenice() {
    var f = frag();
    var d = entry('About me', 'In Venice since December 2024');
    var img = document.querySelector('#about .about-img img');
    if (img) { var p = el('img', 'lp-portrait'); p.src = img.src; p.alt = 'Portrait of Debashis Mishra'; d.appendChild(p); }
    document.querySelectorAll('#about .about-me p.lead').forEach(function (n) { d.appendChild(el('p', null, clean(n.textContent))); });
    f.appendChild(d);
    f.appendChild(timeline('#education', 'Master'));
    return f;
  }
  function buildProjects() {
    var f = frag();
    document.querySelectorAll('#work .project-card').forEach(function (card) {
      var d = entry(txt(card, '.w-title'), [txt(card, '.w-ctegory'), txt(card, '.w-date')].filter(Boolean).join(' · '));
      var img = card.querySelector('.work-img img');
      if (img) { var t = el('img', 'lp-thumb'); t.src = img.src; t.alt = img.alt || ''; t.loading = 'lazy'; d.appendChild(t); }
      var desc = txt(card, '.project-desc');
      if (desc) d.appendChild(el('p', null, desc));
      var links = el('div', 'lp-links');
      card.querySelectorAll('.project-links a').forEach(function (a) { links.appendChild(link(a.href, clean(a.textContent) + ' ↗')); });
      if (links.children.length) d.appendChild(links);
      f.appendChild(d);
    });
    return f;
  }
  function buildSkills() {
    var f = frag();
    var bars = entry('Core skills');
    var labels = document.querySelectorAll('#about .skill-mf > span:not(.pull-right)');
    var vals = document.querySelectorAll('#about .skill-mf .progress-bar');
    labels.forEach(function (lab, i) {
      var v = vals[i] ? vals[i].getAttribute('aria-valuenow') : null;
      if (!v) return;
      var b = el('div', 'lp-bar'), s = el('span');
      s.appendChild(el('em', null, clean(lab.textContent))); s.appendChild(el('em', null, v + '%'));
      var bar = el('i'); bar.style.setProperty('--v', v + '%');
      b.appendChild(s); b.appendChild(bar); bars.appendChild(b);
    });
    if (bars.children.length > 1) f.appendChild(bars);
    document.querySelectorAll('#services .service-box:not(.cert-box)').forEach(function (b) { f.appendChild(para(entry(txt(b, '.s-title')), txt(b, '.s-description'))); });
    var certs = document.querySelectorAll('#services .cert-box');
    if (certs.length) {
      f.appendChild(el('div', 'lp-label', 'Seals & certificates'));
      certs.forEach(function (b) { f.appendChild(entry(txt(b, '.s-title'), txt(b, '.s-description'))); });
    }
    return f;
  }
  function buildContact() {
    var f = frag();
    var d = entry('Send me a letter', 'Based in Venice, Italy');
    var intro = txt(document, '#contact .more-info p.lead');
    if (intro) d.appendChild(el('p', null, intro));
    var facts = el('div', 'lp-facts');
    var m = document.querySelector('#contact a[href^="mailto:"]');
    var email = m ? m.getAttribute('href').replace('mailto:', '') : EMAIL;
    var r = el('div'); r.appendChild(el('b', null, 'Email')); r.appendChild(link('mailto:' + email, email)); facts.appendChild(r);
    document.querySelectorAll('#contact .socials a').forEach(function (a) {
      var name = /linkedin/i.test(a.href) ? 'LinkedIn' : /github/i.test(a.href) ? 'GitHub' : 'Profile';
      var row = el('div'); row.appendChild(el('b', null, name));
      row.appendChild(link(a.href, a.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))); facts.appendChild(row);
    });
    d.appendChild(facts);
    f.appendChild(d);
    return f;
  }

  // ---------- drawing ----------
  function smoothClosed(pts) {
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var m = 0; m < pts.length; m++) {
      var p0 = pts[(m - 1 + pts.length) % pts.length], p1 = pts[m], p2 = pts[(m + 1) % pts.length], p3 = pts[(m + 2) % pts.length];
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
           (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
           p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }
  // a touch of hand-drawn wobble along a real outline
  function coast(lonlat, proj, seed) {
    var rnd = seeded(seed);
    return smoothClosed(lonlat.map(function (p) { var q = proj(p); return [q[0] + (rnd() - 0.5) * 2.2, q[1] + (rnd() - 0.5) * 2.2]; }));
  }
  function blob(cx, cy, r, seed) {
    var rnd = seeded(seed), pts = [];
    for (var i = 0; i < 11; i++) { var a = i / 11 * Math.PI * 2, rr = r * (0.78 + rnd() * 0.36); pts.push([cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr * 0.8]); }
    return smoothClosed(pts);
  }
  function seaLabel(parent, x, y, s, d, rot) {
    var t = sv('text', { x: x, y: y, class: 'm-sea fade', 'text-anchor': 'middle', style: '--d:' + d + 's' }, parent);
    if (rot) t.setAttribute('transform', 'rotate(' + rot + ' ' + x + ' ' + y + ')');
    t.textContent = s;
  }

  function buildSVG() {
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': 'Hand-drawn map of India and Italy showing Debashis Mishra’s journey from Sambalpur to Venice' });
    var defs = sv('defs', null, svg);
    defs.innerHTML =
      '<symbol id="m-fp" viewBox="-5 -9 10 21" overflow="visible"><path d="M0-8C3.2-8 4.2-3.6 3.6-0.4C3.2 1.6 2.6 2.8 2.6 3.8L-2.6 3.8C-2.6 2.8-3.2 1.6-3.6-0.4C-4.2-3.6-3.2-8 0-8Z M0 5.6C2.2 5.6 2.6 7.2 2.4 8.8C2.2 10.4-2.2 10.4-2.4 8.8C-2.6 7.2-2.2 5.6 0 5.6Z"/></symbol>' +
      '<radialGradient id="m-hole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' +
      '<mask id="m-fogmask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="1400"><rect x="-200" y="-200" width="2000" height="1400" fill="#fff"/><g id="m-holes"></g></mask>';

    // land
    var land = sv('g', null, svg);
    [[INDIA, inIndia, 11, 0], [SRI_LANKA, inIndia, 12, 0.5], [ITALY, inItaly, 21, 0.2], [SICILY, inItaly, 22, 0.6], [SARDINIA, inItaly, 23, 0.7]].forEach(function (L) {
      var d = coast(L[0], L[1], L[2]);
      sv('path', { d: d, class: 'm-coast-shade fade', style: '--d:' + (0.8 + L[3]) + 's' }, land);
      sv('path', { d: d, class: 'm-coast draw', pathLength: 1, style: '--d:' + L[3] + 's;--dur:2.2s' }, land);
    });
    // islands for the places that live in ideas rather than on the ground
    PLACES.forEach(function (p) {
      if (!p.island) return;
      var d = blob(p.at[0], p.at[1] + 6, 46, p.island);
      sv('path', { d: d, class: 'm-coast-shade fade', style: '--d:1.6s' }, land);
      sv('path', { d: d, class: 'm-coast draw', pathLength: 1, style: '--d:1.3s;--dur:1.2s' }, land);
    });

    var deco = sv('g', null, svg);
    sv('rect', { x: 22, y: 22, width: W - 44, height: H - 44, rx: 6, class: 'm-line draw', pathLength: 1, style: '--d:.1s;--dur:2.2s', opacity: .6 }, deco);
    sv('rect', { x: 32, y: 32, width: W - 64, height: H - 64, rx: 4, class: 'm-thin draw', pathLength: 1, style: '--d:.3s;--dur:2.2s' }, deco);
    // the Himalaya and the Alps, where they really are
    var rnd = seeded(5);
    [[[78.2, 33.6], [79.5, 32.3], [81.0, 30.4], [83.0, 29.3], [85.0, 28.6], [87.0, 28.2], [89.2, 28.1], [91.5, 28.2], [93.5, 28.6]].map(inIndia),
     [[7.3, 45.75], [8.2, 46.2], [9.2, 46.25], [10.3, 46.4], [11.3, 46.55], [12.4, 46.45], [13.2, 46.3]].map(inItaly)].forEach(function (row, ri) {
      row.forEach(function (m, k) {
        var mx = m[0] + (rnd() - 0.5) * 6, my = m[1] + 8, s = (ri ? 0.55 : 0.6) + rnd() * 0.35;
        sv('path', { d: 'M' + (mx - 16 * s) + ' ' + my + 'L' + mx + ' ' + (my - 24 * s) + 'L' + (mx + 16 * s) + ' ' + my + 'M' + mx + ' ' + (my - 24 * s) + 'L' + (mx + 5 * s) + ' ' + (my - 12 * s) + 'L' + (mx + 2 * s) + ' ' + (my - 7 * s),
          class: 'm-line draw', pathLength: 1, style: '--d:' + (1 + ri * 0.3 + k * 0.05) + 's;--dur:.8s' }, deco);
      });
    });
    // forests of the Western Ghats and central India
    [[74.2, 15.8], [74.6, 14.6], [75.4, 12.6], [76.3, 11.0], [80.6, 22.8], [81.4, 21.6], [82.6, 22.4]].map(inIndia).forEach(function (t, i) {
      sv('path', { d: 'M' + t[0] + ' ' + t[1] + 'v9M' + (t[0] - 5) + ' ' + (t[1] - 2) + 'a5 6 0 1 1 10 0a5 3.5 0 0 1-10 0', class: 'm-thin fade', style: '--d:' + (1.4 + i * 0.04) + 's' }, deco);
    });
    // rivers: Ganga and Mahanadi in India, Po in Italy
    [[[78.1, 30.0], [78.9, 28.3], [80.3, 26.5], [82.0, 25.4], [84.0, 25.6], [86.0, 25.3], [87.8, 24.6], [88.3, 22.5]].map(inIndia),
     [[82.0, 22.6], [83.0, 21.9], [84.0, 21.5], [85.0, 20.7], [86.4, 20.3]].map(inIndia),
     [[7.6, 44.8], [8.8, 45.1], [10.0, 45.05], [11.2, 45.0], [12.4, 44.95]].map(inItaly)].forEach(function (r, i) {
      var d = 'M' + r[0][0] + ' ' + r[0][1];
      for (var k = 1; k < r.length; k++) d += 'L' + r[k][0].toFixed(1) + ' ' + r[k][1].toFixed(1);
      sv('path', { d: d, class: 'm-river draw', pathLength: 1, style: '--d:' + (1.2 + i * 0.2) + 's;--dur:1.4s' }, deco);
    });
    // sea waves
    [[90, 640], [120, 700], [80, 760], [150, 830], [560, 780], [610, 840], [700, 720], [690, 900], [560, 900], [1000, 760], [1080, 860], [1040, 640], [1300, 940], [1560, 560], [1400, 640], [1120, 470], [1530, 360]].forEach(function (p, i) {
      sv('path', { d: 'M' + p[0] + ' ' + p[1] + 'q6-5 12 0t12 0', class: 'm-wave fade', style: '--d:' + (1.6 + i * 0.03) + 's' }, deco);
    });
    seaLabel(deco, 150, 600, 'Arabian Sea', 1.7);
    seaLabel(deco, 640, 790, 'Bay of Bengal', 1.75);
    seaLabel(deco, 1110, 565, 'Mar Tirreno', 1.8);
    seaLabel(deco, 1420, 372, 'Mare Adriatico', 1.85, 32);
    seaLabel(deco, 1400, 935, 'Mar Ionio', 1.9);
    sv('text', { x: 150, y: 470, class: 'm-region fade', 'text-anchor': 'middle', style: '--d:1.3s' }, deco).textContent = 'INDIA';
    sv('text', { x: 1065, y: 345, class: 'm-region fade', 'text-anchor': 'middle', style: '--d:1.4s' }, deco).textContent = 'ITALIA';
    // a friendly sea creature in the Arabian Sea
    var mon = sv('g', { transform: 'translate(120 900)', class: 'fade', style: '--d:1.9s' }, deco);
    var monIn = sv('g', { class: 'm-monster' }, mon);
    monIn.innerHTML = '<path class="m-line" d="M-52 6q8-22 18 0M-30 6q8-26 18 0M-8 6q8-30 20 0q4-24 22-20q10 4 2 12q-6 4-10 0"/><circle cx="25" cy="-11" r="1.8" fill="#3b2615"/><path class="m-wave" d="M-62 12q8-5 16 0t16 0t16 0t16 0t16 0"/>';
    sv('text', { x: 120, y: 946, class: 'm-hand fade', 'font-size': 16, 'text-anchor': 'middle', style: '--d:2s' }, deco).textContent = 'Here be bugs';

    // fog of the unexplored lies over the land; the title, places and travellers stay above it
    sv('rect', { x: -200, y: -200, width: 2000, height: 1400, class: 'm-fog fade', style: '--d:1.2s', mask: 'url(#m-fogmask)' }, deco);

    var chrome = sv('g', null, svg);
    var comp = sv('g', { transform: 'translate(850 860)', class: 'fade', style: '--d:1.5s' }, chrome);
    comp.innerHTML = '<circle r="44" class="m-line"/><circle r="38" class="m-thin"/>' +
      '<g class="m-compass-needle"><path d="M0-40L7-7L0 0L-7-7Z" fill="#3b2615"/><path d="M0 40L7 7L0 0L-7 7Z" fill="#f2e2bf" stroke="#3b2615" stroke-width="1.4"/><path d="M-40 0L-7-6L0 0L-7 6Z M40 0L7-6L0 0L7 6Z" fill="#f2e2bf" stroke="#3b2615" stroke-width="1.2"/></g>' +
      '<text y="-50" text-anchor="middle" class="m-text" font-size="16" font-weight="700">N</text>';
    sv('text', { x: 850, y: 940, class: 'm-hand fade', 'font-size': 15, 'text-anchor': 'middle', style: '--d:1.8s' }, chrome).textContent = 'two lands, not to scale';
    var cart = sv('g', { transform: 'translate(800 72)', class: 'fade', style: '--d:.5s' }, chrome);
    cart.innerHTML = '<path d="M-250-40H250L236-20L250 0L236 20L250 40H-250L-236 20L-250 0L-236-20Z" fill="#f2e2bf" stroke="#3b2615" stroke-width="2"/>' +
      '<path d="M-232-32H232M-232 32H232" class="m-thin"/>' +
      '<text y="-9" text-anchor="middle" class="m-text" font-size="14" letter-spacing="5" font-weight="700">THE ENCHANTED MAP OF</text>' +
      '<text y="24" text-anchor="middle" font-family="IM Fell English, Georgia, serif" font-size="32" fill="#3b2615">Debashis Mishra</text>';

    // trails
    var trails = sv('g', null, svg);
    EDGES.forEach(function (e, i) { sv('path', { d: edgeD(e), class: (e[3] ? 'm-flight' : 'm-trail') + ' fade', style: '--d:' + (1.7 + i * 0.06) + 's' }, trails); });
    var fe = EDGES[5], fa = BY[fe[0]].pin, fb = BY[fe[1]].pin;
    var mid = bez(fa, fe[2], fb, 0.5), mid2 = bez(fa, fe[2], fb, 0.52);
    var ang = Math.atan2(mid2[1] - mid[1], mid2[0] - mid[0]) * 180 / Math.PI;
    var plane = sv('g', { transform: 'translate(' + mid[0].toFixed(0) + ' ' + mid[1].toFixed(0) + ') rotate(' + ang.toFixed(0) + ')', class: 'fade', style: '--d:2s' }, trails);
    plane.innerHTML = '<path d="M-14 0L12-3Q16 0 12 3L-14 0ZM0-2L-6-12H-2L6-2ZM0 2L-6 12H-2L6 2ZM-12-1L-15-6H-12L-9-1ZM-12 1L-15 6H-12L-9 1Z" fill="#3b2615"/>';
    sv('text', { x: mid[0], y: mid[1] - 18, class: 'm-hand fade', 'font-size': 16, 'text-anchor': 'middle', style: '--d:2.1s' }, trails).textContent = 'flew to Venice, December 2024';

    // places: a pin where it really is, and an inked drawing with its name
    var pins = sv('g', null, svg);
    var placesG = sv('g', null, svg);
    PLACES.forEach(function (p, i) {
      var d = (1.5 + i * 0.1) + 's';
      if (p.at[0] !== p.pin[0] || p.at[1] !== p.pin[1]) {
        sv('path', { d: 'M' + p.at[0] + ' ' + (p.at[1] + (p.at[1] < p.pin[1] ? 50 : -48)) + 'L' + p.pin[0] + ' ' + p.pin[1], class: 'm-leader fade', style: '--d:' + d }, pins);
      }
      var pin = sv('g', { transform: 'translate(' + p.pin[0] + ' ' + p.pin[1] + ')', class: 'fade', style: '--d:' + d }, pins);
      sv('circle', { r: 5.5, class: 'm-pin-ring' }, pin);
      sv('circle', { r: 2.6, class: 'm-pin' }, pin);

      var g = sv('g', { class: 'place', transform: 'translate(' + p.at[0] + ' ' + p.at[1] + ')', tabindex: 0, role: 'button', 'aria-label': p.name + ', ' + p.sub + ', ' + p.year + '. Walk here.', 'data-id': p.id }, placesG);
      var pop = sv('g', { class: 'pop', style: '--d:' + d }, g);
      sv('rect', { x: -78, y: -62, width: 156, height: 116, rx: 30, class: 'hit' }, pop);
      sv('circle', { r: 56, cy: -12, class: 'focus-ring' }, pop);
      var dim = sv('g', { class: 'dim' }, pop);
      var bob = sv('g', { class: 'bob' }, dim);
      var icon = sv('g', { transform: 'translate(0 -22) scale(.86)' }, bob);
      ICONS[p.id].forEach(function (part) { sv('path', { d: part[1], class: part[0] === 's' ? 'shape' : 'stroke' }, icon); });
      sv('text', { y: 18, class: 'name' }, dim).textContent = p.name;
      sv('text', { y: 35, class: 'year' }, dim).textContent = p.year;
      var seal = sv('g', { class: 'seal', transform: 'translate(30 -48)' }, pop);
      seal.innerHTML = '<circle r="11" fill="#9e1f1f" stroke="#5e0e0e" stroke-width="1.5"/><text y="4.2" text-anchor="middle" font-family="Cinzel, serif" font-size="11" font-weight="700" fill="#ffd9cc">' + p.seal + '</text>';
      p.node = g;
    });

    var beckon = sv('g', { class: 'beckon', opacity: 0 }, svg);
    sv('circle', { r: 58, cy: -12, class: 'halo' }, beckon);
    sv('circle', { r: 60, cy: -12, class: 'ring' }, beckon);
    sv('text', { y: 58, class: 'tag' }, beckon).textContent = 'START HERE';

    var trail = sv('g', null, svg);
    var actors = sv('g', null, svg);
    return { svg: svg, trail: trail, actors: actors, beckon: beckon, holes: svg.querySelector('#m-holes') };
  }

  function makeActor(parent, label, you) {
    var g = sv('g', { class: 'actor' + (you ? ' you' : ''), opacity: 0 }, parent);
    var idle = sv('g', { class: 'idle' }, g);
    var w = label.length * 10 + 30;
    sv('line', { x1: 0, y1: -4, x2: 0, y2: -22, class: 'stem' }, idle);
    sv('path', { d: 'M' + (-w / 2) + ' -44H' + (w / 2) + 'L' + (w / 2 - 7) + ' -33L' + (w / 2) + ' -22H' + (-w / 2) + 'L' + (-w / 2 + 7) + ' -33Z', class: 'ribbon' }, idle);
    sv('text', { y: -28, class: 'label' }, idle).textContent = label;
    var plane = sv('g', { class: 'plane' }, g);
    sv('path', { d: 'M-14 0L12-3Q16 0 12 3L-14 0ZM0-2L-6-12H-2L6-2ZM0 2L-6 12H-2L6 2ZM-12-1L-15-6H-12L-9-1ZM-12 1L-15 6H-12L-9 1Z' }, plane);
    return { g: g, plane: plane };
  }
  function putActor(a, x, y, angle, flying) {
    a.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
    a.plane.setAttribute('transform', 'rotate(' + (angle || 0).toFixed(0) + ')');
    a.g.classList.toggle('flying', !!flying);
  }

  // ---------- the folded cover ----------
  function coverSVG() {
    var rnd = seeded(31), merlons = '', arches = '', arcade = '';
    for (var i = 0; i < 21; i++) merlons += 'M' + (175 + i * 12) + ' 470v-10h7v10';
    for (var j = 0; j < 7; j++) { var x = 190 + j * 33; arches += 'M' + x + ' 548v-30q11-22 22 0v30z'; }
    for (var k = 0; k < 5; k++) { var x2 = 186 + k * 47; arcade += 'M' + x2 + ' 650v-44q18-30 36 0v44'; }
    var b = [], n = 14;
    for (var m = 0; m < n; m++) { var a = m / n * Math.PI * 2, r = 1 + (rnd() - 0.5) * 0.28; b.push([300 + Math.cos(a) * 118 * r, 560 + Math.sin(a) * 82 * r]); }
    var blot = smoothClosed(b);
    var motto = 'QUI CURIOSUS EST INVENIET · VIAM INVENIAM AUT FACIAM · ';
    return '<svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      // ribbons and flourishes
      '<g class="cv-ink">' +
      '<path class="cdraw" pathLength="1" d="M70 170C34 128 52 66 112 74C158 82 160 136 124 142C96 146 92 112 114 108"/>' +
      '<path class="cdraw" pathLength="1" d="M530 170C566 128 548 66 488 74C442 82 440 136 476 142C504 146 508 112 486 108"/>' +
      '<path class="cdraw" pathLength="1" d="M150 186C170 226 228 214 214 184C206 168 186 176 194 190"/>' +
      '<path class="cdraw" pathLength="1" d="M450 186C430 226 372 214 386 184C394 168 414 176 406 190"/>' +
      '<path class="cdraw" pathLength="1" d="M96 196C88 236 120 262 148 244M504 196C512 236 480 262 452 244"/>' +
      '</g>' +
      '<path d="M118 160Q300 46 482 160" fill="none" stroke="#3b2615" stroke-width="40" stroke-linecap="butt" class="cfade"/>' +
      '<path id="cv-arc" d="M118 160Q300 46 482 160" fill="none" stroke="#f3e5c4" stroke-width="35" class="cfade"/>' +
      '<path d="M118 160l-26 16l10-26z M482 160l26 16l-10-26z" fill="#f3e5c4" stroke="#3b2615" stroke-width="2" class="cfade"/>' +
      '<text class="cv-ribbon cfade" dy="6"><textPath href="#cv-arc" startOffset="50%" text-anchor="middle">ITINERARIUM · DEBASHIS</textPath></text>' +
      // presenter
      '<text x="300" y="262" class="cv-script cfade" font-size="58" text-anchor="middle">Mr.</text>' +
      '<text x="300" y="310" class="cv-name cfade" text-anchor="middle">DEBASHIS MISHRA</text>' +
      '<text x="300" y="340" class="cv-small cfade" text-anchor="middle">AI ENGINEER · SAMBALPUR TO VENICE</text>' +
      '<text x="300" y="388" class="cv-script cfade" font-size="36" text-anchor="middle">is proud to present</text>' +
      // a Venetian palazzo with its bell tower
      '<g class="cv-ink cv-build">' +
      '<path class="cdraw" pathLength="1" d="M120 650V384H160V650M116 384L140 334L164 384Z M128 400h24v20h-24z M140 334V318M134 322l6-6 6 6"/>' +
      '<path class="cdraw" pathLength="1" d="M175 650V470H425V650M175 560H425"/>' +
      '<path class="cdraw" pathLength="1" d="' + merlons + '"/>' +
      '<path class="cdraw" pathLength="1" d="' + arches + '"/>' +
      '<path class="cdraw" pathLength="1" d="' + arcade + '"/>' +
      '<path class="cdraw" pathLength="1" d="M440 650V540H492V650M434 540L466 506L498 540Z M452 560h14v18h-14z"/>' +
      '<path class="cdraw" pathLength="1" d="M90 668q10-6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0M120 690q10-6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0"/>' +
      '<path class="cdraw" pathLength="1" d="M210 708q90 18 180 0l12-10q-104 16-206 2z M352 700V650M346 650h12M352 650l-22 50"/>' +
      '</g>' +
      // the red ink blot with the title
      '<path d="' + blot + '" class="cv-blot cfade"/>' +
      '<circle cx="196" cy="512" r="7" class="cv-blot cfade"/><circle cx="410" cy="604" r="5" class="cv-blot cfade"/><circle cx="388" cy="486" r="3.5" class="cv-blot cfade"/>' +
      '<text x="300" y="545" class="cv-title1 cfade" text-anchor="middle">The Enchanted</text>' +
      '<text x="300" y="602" class="cv-title2 cfade" text-anchor="middle">MAP</text>' +
      // flowing motto ribbons below
      '<path id="cv-w1" d="M40 744C150 708 250 772 360 738S540 712 570 724" fill="none"/>' +
      '<path id="cv-w2" d="M60 772C170 742 270 800 380 768S540 748 560 760" fill="none"/>' +
      '<text class="cv-motto cfade"><textPath href="#cv-w1">' + motto + motto + '</textPath></text>' +
      '<text class="cv-motto cfade" opacity=".7"><textPath href="#cv-w2" startOffset="4%">' + motto + motto + '</textPath></text>' +
      '<g class="cv-steps"></g>' +
      '</svg>';
  }
  function buildCover(root) {
    var cover = el('div', 'map-cover');
    cover.setAttribute('role', 'button');
    cover.setAttribute('tabindex', '0');
    cover.setAttribute('aria-label', 'A folded parchment map. Press to open it.');
    var halves = [];
    ['left', 'right'].forEach(function (side) {
      var half = el('div', 'cover-half ' + side);
      var face = el('div', 'cover-face');
      face.innerHTML = coverSVG();
      half.appendChild(face);
      cover.appendChild(half);
      halves.push(half);
    });
    // the second copy must not reuse the first copy's ids
    var second = halves[1];
    ['cv-arc', 'cv-w1', 'cv-w2'].forEach(function (id) {
      var n = second.querySelector('#' + id); if (!n) return;
      n.id = id + 'b';
      second.querySelectorAll('[href="#' + id + '"]').forEach(function (u) { u.setAttribute('href', '#' + id + 'b'); });
    });
    var spell = el('div', 'cover-spell', 'Curiosity opens every map.');
    var hint = el('div', 'cover-hint');
    hint.innerHTML = '<span aria-hidden="true">✦</span> ' + (touch ? 'Tap' : 'Click') + ' the parchment to open it';
    cover.appendChild(spell);
    root.appendChild(cover);
    root.appendChild(hint);
    return { cover: cover, halves: halves, spell: spell, hint: hint };
  }
  // footprints that wander around the cover while it waits
  function coverSteps(C) {
    var groups = C.cover.querySelectorAll('.cv-steps');
    var path = [];
    for (var i = 0; i <= 80; i++) {
      var t = i / 80 * Math.PI * 2;
      path.push([300 + Math.cos(t - Math.PI / 2) * 262 + Math.sin(t * 3) * 10, 400 + Math.sin(t - Math.PI / 2) * 360 + Math.cos(t * 2) * 12]);
    }
    var k = 0, side = 1, alive = true;
    function step() {
      if (!alive) return;
      var a = path[k % path.length], b = path[(k + 1) % path.length];
      var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      var off = side * 6, x = a[0] + Math.cos(ang + Math.PI / 2) * off, y = a[1] + Math.sin(ang + Math.PI / 2) * off;
      groups.forEach(function (g) {
        var u = sv('path', { d: 'M0-8C3.2-8 4.2-3.6 3.6-0.4C3.2 1.6 2.6 2.8 2.6 3.8L-2.6 3.8C-2.6 2.8-3.2 1.6-3.6-0.4C-4.2-3.6-3.2-8 0-8Z M0 5.6C2.2 5.6 2.6 7.2 2.4 8.8C2.2 10.4-2.2 10.4-2.4 8.8C-2.6 7.2-2.2 5.6 0 5.6Z',
          class: 'cv-fp', transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (ang * 180 / Math.PI + 90).toFixed(0) + ') scale(1.15)' }, g);
        setTimeout(function () { u.remove(); }, 3200);
      });
      side = -side; k++;
      setTimeout(step, 230);
    }
    if (!reduce) step();
    return function () { alive = false; };
  }

  // ---------- state ----------
  var S = null;
  var visited = new Set(store('debmap-seals') || []);
  var current = 'sishu';

  function buildScene() {
    var root = el('div', 'map-root');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'The Enchanted Map: interactive portfolio');
    root.appendChild(el('div', 'map-paper'));
    var view = el('div', 'map-view is-hidden');
    var board = el('div', 'map-board');
    var parts = buildSVG();
    board.appendChild(parts.svg);
    view.appendChild(board);
    root.appendChild(view);

    var ui = el('div', 'map-ui');
    var fold = el('button', 'map-btn map-fold ui-in');
    fold.type = 'button';
    fold.innerHTML = '<span aria-hidden="true">✕</span> Fold the map';
    fold.addEventListener('click', exit);
    var seals = el('div', 'map-seals ui-in');
    seals.setAttribute('aria-live', 'polite');
    var count = el('span', 'count'), slots = el('span', 'slots');
    PLACES.forEach(function () { slots.appendChild(el('span', 'slot')); });
    seals.appendChild(count); seals.appendChild(slots);
    var hint = el('div', 'map-hint ui-in');
    ui.appendChild(fold); ui.appendChild(seals); ui.appendChild(hint);
    root.appendChild(ui);
    document.body.appendChild(root);

    S = { root: root, view: view, board: board, ui: ui, hint: hint, count: count, slots: slots, parts: parts,
      me: makeActor(parts.actors, 'DEBASHIS', false), you: makeActor(parts.actors, 'YOU', true),
      cam: { s: 1, tx: 0, ty: 0, base: null, pan: false, zoomed: false }, walking: false, card: null, letter: null, raf: 0 };

    PLACES.forEach(function (p) {
      p.node.addEventListener('click', function () { if (!S.dragged) walkTo(p.id); });
      p.node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); walkTo(p.id); } });
      if (visited.has(p.id)) { p.node.classList.add('visited'); addHole(p, false); }
    });
    addHole(BY[current], false);
    updateSeals();
    layout();
    idleActors(false);
    setHint();
    setupDrag();
    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKey);
    return root;
  }

  function setHint(text) {
    if (!S) return;
    if (text) { S.hint.textContent = text; return; }
    S.hint.innerHTML = touch
      ? 'Tap a place to walk there · drag to look around'
      : 'Click a place to walk there · or use <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> and <kbd>Enter</kbd>';
  }
  function updateSeals() {
    S.count.textContent = 'Seals ' + visited.size + ' / ' + PLACES.length;
    [].forEach.call(S.slots.children, function (s, i) { s.classList.toggle('on', visited.has(PLACES[i].id)); });
  }
  function nextUnvisited() { for (var i = 0; i < ORDER.length; i++) if (!visited.has(ORDER[i])) return ORDER[i]; return null; }
  function moveBeckon() {
    var id = nextUnvisited(), b = S.parts.beckon;
    if (!id) { b.setAttribute('opacity', 0); return; }
    var p = BY[id];
    b.setAttribute('transform', 'translate(' + p.at[0] + ' ' + p.at[1] + ')');
    b.querySelector('.tag').textContent = visited.size === 0 ? 'START HERE' : 'NEXT STOP';
    b.setAttribute('opacity', 1);
  }
  function addHole(p, animate) {
    if (S.parts.holes.querySelector('[data-id="' + p.id + '"]')) return;
    var g = sv('g', { 'data-id': p.id }, S.parts.holes);
    [p.pin, p.at].forEach(function (c, i) {
      if (i && c[0] === p.pin[0] && c[1] === p.pin[1]) return;
      var circ = sv('circle', { cx: c[0], cy: c[1] - 6, r: i ? 120 : 150, fill: 'url(#m-hole)' }, g);
      if (animate && !reduce) {
        circ.style.transformBox = 'fill-box'; circ.style.transformOrigin = 'center';
        anim(circ, [{ transform: 'scale(0.1)' }, { transform: 'scale(1)' }], { duration: 1100, easing: EASE_OUT });
      }
    });
  }

  // ---------- camera: whole map on wide screens, follow-cam on phones, zoom on arrival ----------
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight, c = S.cam;
    var contain = Math.min(vw / W, vh / H);
    if (contain >= 0.5) { c.pan = false; c.s = contain * 0.98; c.tx = (vw - W * c.s) / 2; c.ty = (vh - H * c.s) / 2; }
    else {
      c.pan = true;
      c.s = Math.max(contain, Math.min((vh - 110) / H, 0.9));
      var p = BY[current];
      centerOn(p.pin[0], p.pin[1] - 40, true);
    }
    c.base = { s: c.s, tx: c.tx, ty: c.ty };
    c.zoomed = false;
    applyCam(0);
  }
  function clampCam() {
    var c = S.cam, vw = window.innerWidth, vh = window.innerHeight, mw = W * c.s, mh = H * c.s;
    c.tx = mw <= vw ? (vw - mw) / 2 : Math.min(0, Math.max(vw - mw, c.tx));
    c.ty = mh <= vh ? (vh - mh) / 2 : Math.min(0, Math.max(vh - mh, c.ty));
  }
  function centerOn(x, y, instant) {
    var c = S.cam, tx = window.innerWidth / 2 - x * c.s, ty = window.innerHeight / 2 - y * c.s;
    if (instant) { c.tx = tx; c.ty = ty; } else { c.tx += (tx - c.tx) * 0.08; c.ty += (ty - c.ty) * 0.08; }
    clampCam();
  }
  function applyCam(ms) {
    var c = S.cam;
    S.board.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.65,0,.35,1)' : 'none';
    S.board.style.transform = 'translate3d(' + c.tx.toFixed(1) + 'px,' + c.ty.toFixed(1) + 'px,0) scale(' + c.s.toFixed(4) + ')';
  }
  // glide in so the place sits in the open part of the screen beside its scroll
  function zoomTo(p, side) {
    var c = S.cam, vw = window.innerWidth, vh = window.innerHeight;
    var fx = (p.pin[0] + p.at[0]) / 2, fy = (p.pin[1] + p.at[1]) / 2;
    var sx, sy, factor;
    if (c.pan) { factor = 1.25; sx = vw / 2; sy = vh * 0.2; }
    else {
      factor = 1.75;
      var cardW = Math.min(440, vw * 0.42) + 26;
      sx = side === 'right' ? (vw - cardW) / 2 : cardW + (vw - cardW) / 2;
      sy = vh / 2;
    }
    c.s = c.base.s * factor;
    c.tx = sx - fx * c.s; c.ty = sy - fy * c.s;
    clampCam();
    c.zoomed = true;
    applyCam(reduce ? 0 : 950);
  }
  function zoomHome() {
    var c = S.cam;
    if (!c.zoomed) return Promise.resolve();
    c.s = c.base.s;
    if (c.pan) { var p = BY[current]; centerOn(p.pin[0], p.pin[1] - 40, true); }
    else { c.tx = c.base.tx; c.ty = c.base.ty; }
    c.zoomed = false;
    applyCam(reduce ? 0 : 750);
    return wait(reduce ? 0 : 700);
  }
  function setupDrag() {
    var start = null;
    S.view.addEventListener('pointerdown', function (e) {
      if (!S.cam.pan || S.walking) return;
      start = { x: e.clientX, y: e.clientY, tx: S.cam.tx, ty: S.cam.ty, moved: false };
    });
    function onMove(e) {
      if (!start || !S) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 7) return;
      start.moved = true; S.view.classList.add('dragging');
      S.cam.tx = start.tx + dx; S.cam.ty = start.ty + dy; clampCam(); applyCam(0);
    }
    function onUp() {
      if (!start || !S) return;
      S.dragged = start.moved; start = null; S.view.classList.remove('dragging');
      setTimeout(function () { if (S) S.dragged = false; }, 0);
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    S.unDrag = function () { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
  }
  var rT = 0;
  function onResize() { clearTimeout(rT); rT = setTimeout(function () { if (S && !S.walking) { layout(); if (S.card) zoomTo(BY[current], S.card.classList.contains('left') ? 'left' : 'right'); } }, 120); }

  // ---------- walking ----------
  function idleActors(show) {
    var p = BY[current];
    putActor(S.me, p.pin[0] - 22, p.pin[1] - 2, 0, false);
    putActor(S.you, p.pin[0] + 34, p.pin[1] + 4, 0, false);
    if (show) { S.me.g.setAttribute('opacity', 1); S.you.g.setAttribute('opacity', 1); }
  }
  function stamp(x, y, angle, side, you) {
    var a = angle * Math.PI / 180, off = side * (you ? 4 : 5.5);
    var px = x + Math.cos(a + Math.PI / 2) * off, py = y + Math.sin(a + Math.PI / 2) * off;
    var u = sv('use', { href: '#m-fp', x: -5, y: -9, width: 10, height: 21, class: 'fp' + (you ? ' you' : ''),
      transform: 'translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ') rotate(' + (angle + 90).toFixed(0) + ') scale(' + (you ? 0.75 : 0.95) + ')' }, S.parts.trail);
    setTimeout(function () { u.remove(); }, 3900);
  }
  function walkTo(id) {
    if (!S || S.walking || S.intro || S.letter) return;
    if (S.card) { closeCard().then(function () { walkTo(id); }); return; }
    if (id === current) { arrive(id); return; }
    S.walking = true;
    zoomHome().then(function () { startWalk(id); });
  }
  function startWalk(id) {
    var nodes = route(current, id), pts = [];
    for (var i = 0; i < nodes.length - 1; i++) {
      var seg = sampleEdge(findEdge(nodes[i], nodes[i + 1]), nodes[i]);
      if (i > 0) seg.shift();
      pts = pts.concat(seg);
    }
    var len = [0], tl = [0];
    for (var k = 1; k < pts.length; k++) {
      var d = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
      len.push(len[k - 1] + d);
      tl.push(tl[k - 1] + d * (pts[k].flight ? 0.32 : 1));
    }
    var T = tl[tl.length - 1];
    var speed = Math.max(0.16, T / 4200);
    var lag = Math.min(60, T * 0.35);
    S.parts.beckon.setAttribute('opacity', 0);
    S.me.g.classList.add('walking'); S.you.g.classList.add('walking');
    setHint('Walking to ' + BY[id].name + '…');
    hideBubble();
    if (S.cam.pan) S.board.style.willChange = 'transform';

    if (reduce) { finish(); return; }
    var start = performance.now(), iMe = 0, iYou = 0, footMe = 0, footYou = 0, sideMe = 1, sideYou = 1;
    function at(t, idx) {
      while (idx < tl.length - 2 && tl[idx + 1] < t) idx++;
      var span = tl[idx + 1] - tl[idx] || 1, f = Math.max(0, Math.min(1, (t - tl[idx]) / span));
      var a = pts[idx], b = pts[idx + 1];
      return { i: idx, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, len: len[idx] + (len[idx + 1] - len[idx]) * f,
        ang: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, flight: a.flight && b.flight };
    }
    function frame(now) {
      if (!S) return;
      var t = (now - start) * speed;
      var m = at(Math.min(t, T), iMe); iMe = m.i;
      var y = at(Math.max(0, Math.min(t - lag, T)), iYou); iYou = y.i;
      if (!m.flight && m.len - footMe >= 15) { stamp(m.x, m.y, m.ang, sideMe, false); sideMe = -sideMe; footMe = m.len; }
      if (m.flight) footMe = m.len;
      if (t > lag && !y.flight && y.len - footYou >= 14) { stamp(y.x, y.y, y.ang, sideYou, true); sideYou = -sideYou; footYou = y.len; }
      if (y.flight) footYou = y.len;
      putActor(S.me, m.x, m.y - 6, m.ang, m.flight);
      putActor(S.you, y.x, y.y - 6, y.ang, y.flight);
      if (S.cam.pan) { centerOn(m.x, m.y - 40, false); applyCam(0); }
      if (t - lag < T) { S.raf = requestAnimationFrame(frame); return; }
      finish();
    }
    function finish() {
      current = id;
      S.walking = false;
      S.board.style.willChange = '';
      S.me.g.classList.remove('walking'); S.you.g.classList.remove('walking');
      idleActors(true);
      setHint();
      if (S.cam.pan) S.cam.base = { s: S.cam.s, tx: S.cam.tx, ty: S.cam.ty };
      arrive(id);
    }
    S.raf = requestAnimationFrame(frame);
  }
  function arrive(id) {
    var p = BY[id], side = p.at[0] > 800 ? 'left' : 'right';
    zoomTo(p, side);
    wait(reduce ? 0 : 380).then(function () { openCard(id, side); });
  }

  function onKey(e) {
    if (!S) return;
    if (S.cover) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCover(); } else if (e.key === 'Escape') { e.preventDefault(); exit(); } return; }
    if (e.key === 'Escape') { e.preventDefault(); if (S.letter) closeLetter(); else if (S.card) closeCard(); else exit(); return; }
    if (S.walking || S.intro || S.letter) return;
    var dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
    var dir = dirs[e.key];
    if (dir) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (S.card && S.card.contains(document.activeElement) && /Arrow/.test(e.key)) return;
      e.preventDefault();
      var here = BY[current], best = null, bestScore = 0.3;
      (ADJ[current] || []).forEach(function (id) {
        var p = BY[id], dx = p.pin[0] - here.pin[0], dy = p.pin[1] - here.pin[1], L = Math.hypot(dx, dy) || 1;
        var score = (dx * dir[0] + dy * dir[1]) / L;
        if (score > bestScore) { bestScore = score; best = id; }
      });
      if (best) walkTo(best);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && !S.card && document.activeElement === document.body) { e.preventDefault(); arrive(current); }
  }

  // ---------- speech bubble ----------
  function showBubble() {
    var p = BY[current];
    var bx = p.at[0] + 10, by = p.at[1] - 118;
    var g = sv('g', { class: 'bubble', transform: 'translate(' + bx + ' ' + by + ')' }, S.parts.actors);
    var line2 = touch ? 'Tap a place to explore it' : 'Click a place, or use the arrow keys';
    var w = Math.max(220, line2.length * 7.6 + 30);
    sv('rect', { x: -w / 2, y: -30, width: w, height: 58, rx: 14 }, g);
    sv('path', { d: 'M-10 28L0 44L10 28', fill: '#fffaf0', stroke: '#3b2615', 'stroke-width': 1.4 }, g);
    sv('path', { d: 'M-9 27H9', stroke: '#fffaf0', 'stroke-width': 3 }, g);
    sv('text', { y: -8, class: 'b1' }, g).textContent = 'Follow my footsteps!';
    sv('text', { y: 14 }, g).textContent = line2;
    anim(g, [{ opacity: 0, transform: 'translate(' + bx + 'px,' + (by + 10) + 'px)' }, { opacity: 1, transform: 'translate(' + bx + 'px,' + by + 'px)' }], { duration: 500, easing: EASE_OUT });
    S.bubble = g;
    S.bubbleT = setTimeout(hideBubble, 7000);
  }
  function hideBubble() {
    if (!S || !S.bubble) return;
    var b = S.bubble; S.bubble = null; clearTimeout(S.bubbleT);
    anim(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(function () { b.remove(); });
  }

  // ---------- the scroll card ----------
  function openCard(id, side) {
    if (!S || S.card) return;
    var p = BY[id], fresh = !visited.has(id);
    var card = el('section', 'mcard ' + (side || 'right'));
    card.setAttribute('aria-label', p.name);
    var top = el('div', 'rod'), bottom = el('div', 'rod');
    var body = el('div', 'mcard-body');
    body.tabIndex = 0;
    var close = el('button', 'mc-close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Roll up the scroll');
    close.addEventListener('click', function () { closeCard(); });
    body.appendChild(el('div', 'mc-year', p.year + ' · ' + p.sub));
    body.appendChild(el('h3', 'mc-title', p.name));
    body.appendChild(el('p', 'mc-lead', p.lead));
    var o = el('span'); o.innerHTML = ORN; o.firstChild.setAttribute('class', 'mc-orn'); body.appendChild(o.firstChild);
    var seal = el('div', 'mc-seal' + (fresh ? '' : ' on'), p.seal);
    seal.setAttribute('aria-hidden', 'true');
    body.appendChild(seal);
    body.appendChild(p.build());
    var foot = el('div', 'mc-foot');
    var nxt = el('button', 'mc-next'); nxt.type = 'button';
    foot.appendChild(nxt);
    body.appendChild(foot);
    card.appendChild(top); card.appendChild(body); card.appendChild(bottom); card.appendChild(close);
    S.ui.appendChild(card);
    S.card = card;

    if (fresh) {
      visited.add(id);
      store('debmap-seals', Array.from(visited));
      p.node.classList.add('visited');
      addHole(p, true);
      updateSeals();
      wait(650).then(function () {
        seal.classList.add('on');
        anim(seal, [{ transform: 'scale(2.6) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.92) rotate(-10deg)', opacity: 1, offset: 0.7 }, { transform: 'scale(1) rotate(-12deg)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.3,.6,.4,1)' });
        var slot = S && S.slots.children[ORDER.indexOf(id)];
        if (slot) anim(slot, [{ transform: 'scale(0)' }, { transform: 'scale(1.5)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 500, delay: 250, easing: EASE_OUT, fill: 'none' });
      });
    }
    var nextId = nextUnvisited();
    if (nextId) { nxt.innerHTML = 'Next stop: ' + BY[nextId].name + ' <span aria-hidden="true">→</span>'; nxt.addEventListener('click', function () { walkTo(nextId); }); }
    else { nxt.classList.add('gold'); nxt.innerHTML = 'Open your sealed letter <span aria-hidden="true">✉</span>'; nxt.addEventListener('click', function () { closeCard().then(showLetter); }); }
    moveBeckon();

    var h = body.getBoundingClientRect().height;
    anim(body, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 650, easing: EASE_OUT });
    anim(bottom, [{ transform: 'translateY(' + (-h + 10) + 'px)' }, { transform: 'translateY(0)' }], { duration: 650, easing: EASE_OUT });
    anim(close, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 450, fill: 'both' });
    body.focus({ preventScroll: true });
  }
  function closeCard() {
    if (!S || !S.card) return Promise.resolve();
    var card = S.card; S.card = null;
    var body = card.querySelector('.mcard-body'), bottom = card.querySelectorAll('.rod')[1];
    var h = body.getBoundingClientRect().height;
    anim(bottom, [{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-h + 10) + 'px)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.75,0)' });
    return anim(body, [{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.75,0)' })
      .then(function () { return anim(card, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); })
      .then(function () {
        card.remove();
        if (!S) return;
        var n = BY[current] && BY[current].node; if (n) n.focus({ preventScroll: true });
        if (!S.walking) zoomHome();
      });
  }

  // ---------- the sealed letter ----------
  function showLetter() {
    if (!S || S.letter) return;
    var wrap = el('div', 'mletter');
    var box = el('div', 'mletter-box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'A sealed letter');
    box.appendChild(el('div', 'mc-seal on', 'D'));
    box.appendChild(el('div', 'mc-year', 'All ' + PLACES.length + ' seals collected'));
    box.appendChild(el('h3', null, 'You explored every corner.'));
    box.appendChild(el('p', null, 'Thank you for travelling through my story, from Sishu Mandir in Dhanupali to the canals of Venice. If you would like to write the next chapter together, I would love to hear from you.'));
    var acts = el('div', 'mletter-actions');
    var mail = link('mailto:' + EMAIL + '?subject=' + encodeURIComponent('Hello Debashis'), 'Write to me ✉'); mail.className = 'mc-next gold';
    acts.appendChild(mail);
    var li = document.querySelector('#contact .socials a[href*="linkedin"]');
    if (li) { var l2 = link(li.href, 'LinkedIn ↗'); l2.className = 'mc-next'; acts.appendChild(l2); }
    var back = el('button', 'mc-next', 'Keep exploring'); back.type = 'button'; back.addEventListener('click', closeLetter);
    acts.appendChild(back);
    box.appendChild(acts);
    wrap.appendChild(box);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeLetter(); });
    S.ui.appendChild(wrap);
    S.letter = wrap;
    anim(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    anim(box, [{ transform: 'translateY(40px) rotate(-2deg) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: EASE_OUT });
    mail.focus({ preventScroll: true });
  }
  function closeLetter() {
    if (!S || !S.letter) return;
    var w = S.letter; S.letter = null;
    anim(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(function () { w.remove(); });
  }

  // ---------- opening the folded map ----------
  function openCover() {
    if (!S || !S.cover || S.cover.opening) return;
    var C = S.cover; C.opening = true;
    clearTimeout(C.auto);
    anim(C.hint, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
    // the words write themselves in ink, then the map unfolds
    C.spell.classList.add('on');
    wait(reduce ? 0 : 1300).then(function () {
      C.stopSteps();
      S.view.classList.remove('is-hidden');
      S.root.classList.add(reduce ? 'drawn' : 'drawing');
      anim(C.cover, [{ transform: 'translate(-50%, -50%) scale(1)' }, { transform: 'translate(-50%, -50%) scale(1.06)' }], { duration: 1300, easing: EASE });
      anim(C.halves[0], [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-70deg)', opacity: 1, offset: 0.55 }, { transform: 'rotateY(-108deg)', opacity: 0 }], { duration: 1300, easing: EASE });
      anim(C.spell, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
      return anim(C.halves[1], [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(70deg)', opacity: 1, offset: 0.55 }, { transform: 'rotateY(108deg)', opacity: 0 }], { duration: 1300, easing: EASE });
    }).then(function () {
      C.cover.remove(); C.hint.remove();
      S.cover = null;
      return wait(1500);
    }).then(function () {
      if (!S) return;
      var rootNow = S.root;
      wait(1300).then(function () { rootNow.classList.remove('drawing'); rootNow.classList.add('drawn'); });
      [].forEach.call(S.ui.querySelectorAll('.ui-in'), function (n, i) {
        var hint = n.classList.contains('map-hint');
        anim(n, [{ opacity: 0, transform: hint ? 'translate(-50%, 10px)' : 'translateY(-10px)' }, { opacity: 1, transform: hint ? 'translate(-50%, 0)' : 'none' }], { duration: 500, delay: i * 90, easing: EASE_OUT });
      });
      idleActors(true);
      anim(S.me.g, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
      anim(S.you.g, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, fill: 'both' });
      moveBeckon();
      S.intro = false;
      if (visited.size < PLACES.length) wait(500).then(function () { if (S && !S.card && !S.walking) showBubble(); });
      S.root.querySelector('.map-fold').focus({ preventScroll: true });
    });
  }

  // ---------- enter / exit ----------
  var busy = false, active = false;
  function bookOnScreen(img) {
    var iw = img.naturalWidth || 564, ih = img.naturalHeight || 752, vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.max(vw / iw, vh / ih);
    return { x: (vw - iw * s) / 2 + BOOK.x * iw * s, y: (vh - ih * s) / 2 + BOOK.y * ih * s, zoom: Math.max(3, Math.min(9, (vw / (BOOK.w * iw * s)) * 1.35)) };
  }
  function heroLayer() {
    var z = el('div', 'map-zoom');
    z.style.backgroundImage = 'url(' + HERO_IMG + ')';
    z.appendChild(el('div', 'map-zoom-shade'));
    document.body.appendChild(z);
    return z;
  }
  function loadImg() { return new Promise(function (res) { var i = new Image(); i.onload = i.onerror = function () { res(i); }; i.src = HERO_IMG; }); }

  function enter() {
    if (busy || active) return;
    busy = true;
    var html = document.documentElement;
    loadImg().then(function (img) {
      var b = bookOnScreen(img), atTop = window.scrollY < 40;
      var z = heroLayer(), shade = z.firstChild;
      z.style.transformOrigin = b.x + 'px ' + b.y + 'px';
      html.classList.add('map-lock');
      return (atTop ? Promise.resolve() : anim(z, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 })).then(function () {
        html.classList.add('map-active');
        var glow = el('div', 'map-glow');
        glow.style.left = b.x + 'px'; glow.style.top = b.y + 'px';
        document.body.appendChild(glow);
        anim(shade, [{ opacity: 0.6 }, { opacity: 0.05 }], { duration: 1300, easing: EASE });
        var dive = anim(z, [{ transform: 'scale(1)' }, { transform: 'scale(' + b.zoom + ')' }], { duration: 1400, easing: EASE });
        var glowIn = wait(700).then(function () { return anim(glow, [{ opacity: 0, transform: 'scale(.15)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 750, easing: EASE_OUT }); });
        return Promise.all([dive, glowIn]).then(function () { return glow; });
      }).then(function (glow) {
        var root = buildScene();
        S.intro = true;
        var C = buildCover(root);
        S.cover = C;
        C.stopSteps = coverSteps(C);
        z.remove();
        C.cover.classList.add('inking');
        C.cover.addEventListener('click', openCover);
        anim(C.cover, [{ opacity: 0, transform: 'translate(-50%, -48%) scale(.94)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }], { duration: 900, easing: EASE_OUT });
        anim(C.hint, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1800, fill: 'both' });
        anim(glow, [{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-out' }).then(function () { glow.remove(); });
        C.auto = setTimeout(openCover, 12000); // never keep anyone waiting forever
        busy = false; active = true;
        C.cover.focus({ preventScroll: true });
      });
    });
  }

  function exit() {
    if (busy || !active || !S) return;
    busy = true;
    var html = document.documentElement, root = S.root;
    cancelAnimationFrame(S.raf);
    if (S.cover) { clearTimeout(S.cover.auto); S.cover.stopSteps(); }
    loadImg().then(function (img) {
      var b = bookOnScreen(img);
      var glow = el('div', 'map-glow');
      glow.style.left = b.x + 'px'; glow.style.top = b.y + 'px';
      document.body.appendChild(glow);
      anim(root, [{ transform: 'scale(1)' }, { transform: 'scale(.96)' }], { duration: 600, easing: EASE });
      return anim(glow, [{ opacity: 0, transform: 'scale(1.2)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 650, easing: EASE }).then(function () {
        teardown();
        var z = heroLayer(), shade = z.firstChild;
        shade.style.opacity = '0.05';
        z.style.transformOrigin = b.x + 'px ' + b.y + 'px';
        z.style.transform = 'scale(' + b.zoom + ')';
        anim(glow, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' }).then(function () { glow.remove(); });
        anim(shade, [{ opacity: 0.05 }, { opacity: 0.6 }], { duration: 1200, easing: EASE });
        return anim(z, [{ transform: 'scale(' + b.zoom + ')' }, { transform: 'scale(1)' }], { duration: 1250, easing: EASE }).then(function () { return z; });
      });
    }).then(function (z) {
      html.classList.remove('map-active');
      return anim(z, [{ opacity: 1 }, { opacity: 0 }], { duration: 350 }).then(function () { z.remove(); });
    }).then(function () {
      html.classList.remove('map-lock');
      busy = false; active = false;
      var t = document.querySelector('.btn-explore') || document.getElementById('lib-trigger');
      if (t) t.focus({ preventScroll: true });
    });
  }
  function teardown() {
    if (!S) return;
    cancelAnimationFrame(S.raf);
    clearTimeout(S.bubbleT);
    if (S.unDrag) S.unDrag();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKey);
    S.root.remove();
    S = null;
  }

  window.DebMap = { enter: enter, exit: exit, reset: function () { visited.clear(); store('debmap-seals', []); } };
})();
