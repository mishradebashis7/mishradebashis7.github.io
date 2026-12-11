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
  var W = 1600, H = 1320;
  var HERO_IMG = 'assets/img/BGimage.jpg';
  var BOOK = { x: 0.305, y: 0.654, w: 0.26 };
  var EMAIL = 'mishradebashis727@gmail.com';
  var ART = 'assets/map/art/';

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
  // Each place is an ink drawing ['I', file, x, y, width, height], ground line near y = 14
  var ICONS = {
    sishu: [['I', 'place-sishu.png', -91, -119, 183, 133]],
    jnv: [['I', 'place-jnv.png', -91, -97, 183, 111]],
    super30: [['I', 'place-super30.png', -83, -130, 166, 144]],
    iter: [['I', 'place-iter.png', -91, -96, 183, 110]],
    kanpur: [['I', 'place-kanpur.png', -97, -101, 195, 115]],
    noida: [['I', 'place-dxc.png', -91, -102, 183, 116]],
    venice: [['I', 'place-venice.png', -85, -129, 171, 143]],
    arena: [['I', 'place-hackathon.png', -79, -143, 159, 157]],
    archive: [['I', 'place-skills.png', -79, -134, 159, 148]],
    post: [['I', 'place-post.png', -79, -135, 159, 149]]
  };
  var KIND = { s: 'shape', l: 'stroke', d: 'dark', r: 'red', h: 'hatch', p: 'rotor' };
  function drawParts(parts, parent) {
    parts.forEach(function (part) {
      if (part[0] === 'G') {
        var g = sv('g', { class: part[1] }, parent);
        if (part[3]) g.setAttribute('transform', part[3]);
        drawParts(part[2], g);
        return;
      }
      if (part[0] === 'I') {
        sv('image', { href: ART + part[1], x: part[2], y: part[3], width: part[4], height: part[5], class: 'ink-art' }, parent);
        return;
      }
      sv('path', { d: part[1], class: KIND[part[0]] }, parent);
    });
  }

  var PLACES = [
    { id: 'sishu', name: 'Sishu Mandir', sub: 'Dhanupali, Sambalpur', year: 'KG – Class 5', pin: [428, 545], at: [290, 592], seal: 'S',
      lead: 'Where it all began, in my home town of Sambalpur.', build: buildSishu },
    { id: 'jnv', name: 'JNV Sambalpur', sub: 'Class 6 – 12', year: '2009 – 2016', pin: [446, 566], at: [370, 775], seal: 'J',
      lead: 'Seven years at a residential school that taught me independence.', build: buildJnv },
    { id: 'super30', name: 'OMC Super 30', sub: 'Bhubaneswar', year: '2016 – 2017', pin: [474, 579], at: [585, 612], seal: 'O',
      lead: 'One focused year preparing for the engineering entrance exams.', build: buildSuper30 },
    { id: 'iter', name: 'ITER, SOA University', sub: 'Bhubaneswar', year: '2017 – 2021', pin: [490, 597], at: [560, 800], seal: 'I',
      lead: 'Four years of computer science, a first ML internship and a final-year ML app.', build: buildIter },
    { id: 'kanpur', name: 'IIT Kanpur', sub: 'UAV research', year: 'Summer 2019', pin: [345, 420], at: [450, 322], seal: 'K',
      lead: 'Teaching drones to find their own way.', build: function () { return timeline('#experience', 'Research'); } },
    { id: 'noida', name: 'DXC Technology', sub: 'Noida office', year: '2021 – 2024', pin: [272, 364], at: [168, 288], seal: 'N',
      lead: 'Three years of production code, working from home in Sambalpur.', build: buildNoida },
    { id: 'venice', name: 'Venice', sub: 'Ca’ Foscari University', year: 'Dec 2024 → now', pin: [1233, 273], at: [1340, 244], seal: 'V',
      lead: 'A new chapter in AI and data engineering, by the canals.', build: buildVenice },
    { id: 'arena', name: 'Hackathon Isle', sub: 'my projects', year: '2025 – 2026', pin: [430, 1170], at: [430, 1170], seal: 'H', island: 7,
      lead: 'Where ideas get built against the clock.', build: buildProjects },
    { id: 'archive', name: 'Skills Archive', sub: 'tools & certificates', year: 'always growing', pin: [800, 1178], at: [800, 1178], seal: 'A', island: 13,
      lead: 'Every tool I have learned to wield.', build: buildSkills },
    { id: 'post', name: 'Post Office', sub: 'get in touch', year: 'your move', pin: [1170, 1170], at: [1170, 1170], seal: 'P', island: 21,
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
    ['noida', 'venice', [[560, 250], [960, 235]], true],
    ['venice', 'arena', [[1150, 760], [640, 980]], true],
    ['arena', 'archive', [[615, 1140]]],
    ['archive', 'post', [[985, 1140]]]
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

  // ---------- old-map ornament: handwriting, splatters, compass ----------
  var LATIN = 'hic incipit iter debashis per terras indiae et maria ad lagunam venetam \u00b7 curiositas viam monstrat \u00b7 qui quaerit invenit \u00b7 ab sambalpur ad venetias \u00b7 scientia lumen est \u00b7 ars machinae et ingenium hominis \u00b7 per aspera ad astra \u00b7 data docent \u00b7 ';
  function scribble(parent, x, y, w, rows, seed) {
    var rnd = seeded(seed * 7 + 3), per = Math.floor(w / 4.6), g = sv('g', { class: 'fade', style: '--d:' + (2 + seed * 0.08) + 's' }, parent);
    var src = LATIN + LATIN + LATIN, pos = Math.floor(rnd() * 120);
    for (var i = 0; i < rows; i++) {
      var len = Math.max(8, per - Math.floor(rnd() * per * 0.25));
      sv('text', { x: x, y: y + i * 13, class: 'm-script' }, g).textContent = src.substr(pos, len);
      pos = (pos + len) % (LATIN.length * 2);
    }
  }
  function splatter(parent, x, y, seed) {
    var rnd = seeded(seed), out = '';
    for (var i = 0; i < 9; i++) {
      var a = rnd() * 6.28, r = rnd() * 22, rr = 0.6 + rnd() * (i ? 2.4 : 6);
      out += '<circle cx="' + (x + Math.cos(a) * r).toFixed(1) + '" cy="' + (y + Math.sin(a) * r).toFixed(1) + '" r="' + rr.toFixed(1) + '"/>';
    }
    var g = sv('g', { class: 'm-splat fade', style: '--d:2.3s' }, parent);
    g.innerHTML = out;
  }
  // the engraved border, cut into nine pieces: corners stay true, edges stretch
  function frame(parent, x, y, w, h) {
    var SW = 1278, SH = 699, C = 210, k = 0.7, c = C * k;
    var g = sv('g', { class: 'deco-art fade', style: '--d:.2s' }, parent);
    var xs = [[x, c, 0, C], [x + c, w - 2 * c, C, SW - 2 * C], [x + w - c, c, SW - C, C]];
    var ys = [[y, c, 0, C], [y + c, h - 2 * c, C, SH - 2 * C], [y + h - c, c, SH - C, C]];
    xs.forEach(function (X) { ys.forEach(function (Y) {
      if (X[2] === C && Y[2] === C) return;
      var cell = sv('svg', { x: X[0], y: Y[0], width: X[1], height: Y[1], viewBox: X[2] + ' ' + Y[2] + ' ' + X[3] + ' ' + Y[3], preserveAspectRatio: 'none', overflow: 'hidden', style: 'overflow:hidden' }, g);
      sv('image', { href: ART + 'frame-border.png', width: SW, height: SH }, cell);
    }); });
  }
  // [file, x, y, w, h, caption]
  var SCENES = [
    ['hirakud', 380, 420, 120, 67, 'Hirakud Dam'],
    ['konark', 684, 520, 100, 85, 'Konark'],
    ['banyan', 105, 440, 90, 75, ''],
    ['dhow', 55, 625, 100, 86, ''],
    ['whale', 650, 885, 100, 72, ''],
    ['pisa', 1100, 362, 100, 78, 'Pisa'],
    ['colosseum', 1190, 405, 100, 71, 'Roma'],
    ['burano', 1290, 330, 80, 55, 'Burano']
  ];
  function buildSVG() {
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': 'Hand-drawn map of India and Italy showing Debashis Mishra’s journey from Sambalpur to Venice' });
    var defs = sv('defs', null, svg);
    defs.innerHTML =
      '<symbol id="m-fp" viewBox="-5 -9 10 21" overflow="visible"><path d="M0-8C3.2-8 4.2-3.6 3.6-0.4C3.2 1.6 2.6 2.8 2.6 3.8L-2.6 3.8C-2.6 2.8-3.2 1.6-3.6-0.4C-4.2-3.6-3.2-8 0-8Z M0 5.6C2.2 5.6 2.6 7.2 2.4 8.8C2.2 10.4-2.2 10.4-2.4 8.8C-2.6 7.2-2.2 5.6 0 5.6Z"/></symbol>' +
      '<radialGradient id="m-hole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' +
      '<mask id="m-fogmask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="1720"><rect x="-200" y="-200" width="2000" height="1720" fill="#fff"/><g id="m-holes"></g></mask>';

    // land
    var land = sv('g', null, svg);
    // engraved terrain texture, clipped inside the real Indian coastline
    var clipIn = sv('clipPath', { id: 'm-clip-in' }, defs);
    [[INDIA, 11], [SRI_LANKA, 12]].forEach(function (L) { sv('path', { d: coast(L[0], inIndia, L[1]) }, clipIn); });
    sv('image', { href: ART + 'terrain-india.png', x: 30, y: 115, width: 740, height: 860, preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#m-clip-in)', class: 'terrain fade', style: '--d:1.6s' }, land);
    var clipIt = sv('clipPath', { id: 'm-clip-it' }, defs);
    [[ITALY, 21], [SICILY, 22], [SARDINIA, 23]].forEach(function (L) { sv('path', { d: coast(L[0], inItaly, L[1]) }, clipIt); });
    sv('image', { href: ART + 'terrain-italy.png', x: 920, y: 140, width: 760, height: 760, preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#m-clip-it)', class: 'terrain fade', style: '--d:1.7s' }, land);
    // engraved waves over the open sea (the land is cut out of it)
    var seaMask = sv('mask', { id: 'm-seamask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, defs);
    sv('rect', { width: W, height: H, fill: '#fff' }, seaMask);
    [[INDIA, inIndia, 11], [SRI_LANKA, inIndia, 12], [ITALY, inItaly, 21], [SICILY, inItaly, 22], [SARDINIA, inItaly, 23]].forEach(function (L) { sv('path', { d: coast(L[0], L[1], L[2]), fill: '#000' }, seaMask); });
    var seaG = sv('g', { mask: 'url(#m-seamask)', class: 'sea-tex fade', style: '--d:1.5s' }, svg);
    svg.insertBefore(seaG, land);
    for (var sx = 0; sx < W; sx += 400) for (var sy = 0; sy < H; sy += 400) sv('image', { href: ART + 'sea-texture.png', x: sx, y: sy, width: 400, height: 400 }, seaG);
    [[INDIA, inIndia, 11, 0], [SRI_LANKA, inIndia, 12, 0.5], [ITALY, inItaly, 21, 0.2], [SICILY, inItaly, 22, 0.6], [SARDINIA, inItaly, 23, 0.7]].forEach(function (L) {
      var d = coast(L[0], L[1], L[2]);
      sv('path', { d: d, class: 'm-coast-shade fade', style: '--d:' + (0.8 + L[3]) + 's' }, land);
      sv('path', { d: d, class: 'm-coast draw', pathLength: 1, style: '--d:' + L[3] + 's;--dur:2.2s' }, land);
      sv('path', { d: d, id: 'm-c' + L[2], fill: 'none' }, defs);
    });
    // tiny handwriting running along the coasts, as on old enchanted maps
    [['m-c11', 0], ['m-c21', 1]].forEach(function (c) {
      var t = sv('text', { class: 'm-script fade', dy: -5, style: '--d:' + (2.2 + c[1] * 0.2) + 's' }, land);
      var tp = sv('textPath', { href: '#' + c[0], startOffset: '0' }, t);
      tp.textContent = (LATIN + LATIN + LATIN).toUpperCase();
    });
    var deco = sv('g', null, svg);
    frame(deco, 10, 10, W - 20, H - 20);
    // the Himalaya and the Alps, where they really are
    var rnd = seeded(5);
    [[[78.2, 33.6], [79.5, 32.3], [81.0, 30.4], [83.0, 29.3], [85.0, 28.6], [87.0, 28.2], [89.2, 28.1], [91.5, 28.2], [93.5, 28.6]].map(inIndia),
    ].forEach(function (row, ri) {
      row.forEach(function (m, k) {
        var mx = m[0] + (rnd() - 0.5) * 6, my = m[1] + 8, s = (ri ? 0.55 : 0.6) + rnd() * 0.35;
        sv('path', { d: 'M' + (mx - 16 * s) + ' ' + my + 'L' + mx + ' ' + (my - 24 * s) + 'L' + (mx + 16 * s) + ' ' + my + 'M' + mx + ' ' + (my - 24 * s) + 'L' + (mx + 5 * s) + ' ' + (my - 12 * s) + 'L' + (mx + 2 * s) + ' ' + (my - 7 * s),
          class: 'm-line draw', pathLength: 1, style: '--d:' + (1 + ri * 0.3 + k * 0.05) + 's;--dur:.8s' }, deco);
      });
    });
    sv('image', { href: ART + 'deco-mountains.png', x: 1030, y: 180, width: 240, height: 52, class: 'deco-art fade', style: '--d:1.2s' }, deco);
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
    seaLabel(deco, 735, 690, 'Bay of Bengal', 1.75);
    seaLabel(deco, 1095, 490, 'Mar Tirreno', 1.8);
    seaLabel(deco, 1515, 292, 'Mare Adriatico', 1.85, 32);
    seaLabel(deco, 1400, 935, 'Mar Ionio', 1.9);
    sv('text', { x: 205, y: 830, class: 'm-region fade', 'text-anchor': 'middle', transform: 'rotate(-62 205 830)', style: '--d:1.3s' }, deco).textContent = 'INDIA';
    sv('text', { x: 800, y: 1003, class: 'm-hand fade', 'font-size': 17, 'text-anchor': 'middle', style: '--d:2s' }, deco).textContent = 'the southern isles \u00b7 where I build next';
    sv('text', { x: 1065, y: 345, class: 'm-region fade', 'text-anchor': 'middle', style: '--d:1.4s' }, deco).textContent = 'ITALIA';
    // a friendly sea serpent in the Arabian Sea
    sv('image', { href: ART + 'deco-serpent.png', x: 40, y: 935, width: 160, height: 92, class: 'deco-art fade', style: '--d:1.9s' }, deco);
    sv('text', { x: 120, y: 1046, class: 'm-hand fade', 'font-size': 16, 'text-anchor': 'middle', style: '--d:2s' }, deco).textContent = 'Here be bugs';
    // engraved landmarks filling the quiet corners of both lands and seas
    SCENES.forEach(function (s, i) {
      sv('image', { href: ART + 'scene-' + s[0] + '.png', x: s[1], y: s[2], width: s[3], height: s[4], class: 'deco-art scene fade', style: '--d:' + (1.6 + i * 0.05) + 's' }, deco);
      if (s[5]) sv('text', { x: s[1] + s[3] / 2, y: s[2] + s[4] + 13, class: 'm-hand scene-cap fade', 'font-size': 13, 'text-anchor': 'middle', style: '--d:' + (1.7 + i * 0.05) + 's' }, deco).textContent = s[5];
    });

    // paragraphs of faded handwriting fill the open seas
    [[790, 270, 120, 26, 3], [1440, 205, 120, 6, 5], [1040, 900, 300, 3, 6]].forEach(function (b) {
      scribble(deco, b[0], b[1], b[2], b[3], b[4]);
    });
    splatter(deco, 700, 150, 7); splatter(deco, 1540, 860, 11); splatter(deco, 90, 230, 13); splatter(deco, 980, 960, 17);

    // fog of the unexplored lies over the land; the title, places and travellers stay above it
    sv('rect', { x: -200, y: -200, width: 2000, height: 1720, class: 'm-fog fade', style: '--d:1.2s', mask: 'url(#m-fogmask)' }, deco);

    var chrome = sv('g', null, svg);
    sv('image', { href: ART + 'deco-compass.png', x: 765, y: 737, width: 170, height: 157, class: 'deco-art fade', style: '--d:1.5s' }, chrome);
    sv('text', { x: 850, y: 925, class: 'm-hand fade', 'font-size': 15, 'text-anchor': 'middle', style: '--d:1.8s' }, chrome).textContent = 'two lands, not to scale';
    // the title, lettered onto an engraved ribbon
    var title = sv('g', { class: 'fade', style: '--d:.5s' }, chrome);
    sv('image', { href: ART + 'deco-title.png', x: 560, y: 0, width: 480, height: 187, class: 'deco-art' }, title);
    sv('path', { id: 'm-band', d: 'M709 160Q800 146 912 118', fill: 'none' }, title);
    var tt = sv('text', { class: 'm-title-name' }, title);
    var ttp = sv('textPath', { href: '#m-band', startOffset: '50%', 'text-anchor': 'middle' }, tt); ttp.textContent = 'Debashis Mishra';
    sv('text', { x: 798, y: 84, class: 'm-title-kicker', 'text-anchor': 'middle' }, title).textContent = 'THE ENCHANTED MAP OF';
    // engraved flourishes in the two top corners

    // trails
    var trails = sv('g', null, svg);
    EDGES.forEach(function (e, i) { sv('path', { d: edgeD(e), class: (e[3] ? 'm-flight' : 'm-trail') + ' fade', style: '--d:' + (1.7 + i * 0.06) + 's' }, trails); });
    var fe = EDGES[5], fa = BY[fe[0]].pin, fb = BY[fe[1]].pin;
    var mid = bez(fa, fe[2], fb, 0.5), mid2 = bez(fa, fe[2], fb, 0.52);
    var ang = Math.atan2(mid2[1] - mid[1], mid2[0] - mid[0]) * 180 / Math.PI;
    var plane = sv('g', { transform: 'translate(' + mid[0].toFixed(0) + ' ' + mid[1].toFixed(0) + ') rotate(' + ang.toFixed(0) + ')', class: 'fade', style: '--d:2s' }, trails);
    sv('image', { href: ART + 'deco-plane.png', x: -40, y: -20, width: 80, height: 39, class: 'deco-art' }, plane);
    sv('text', { x: mid[0], y: mid[1] - 26, class: 'm-hand fade', 'font-size': 16, 'text-anchor': 'middle', style: '--d:2.1s' }, trails).textContent = 'flew to Venice, December 2024';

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
      sv('rect', { x: -95, y: -138, width: 190, height: 192, rx: 30, class: 'hit' }, pop);
      sv('circle', { r: 88, cy: -48, class: 'focus-ring' }, pop);
      var tag = sv('g', { class: 'readtag', transform: 'translate(0 62)' }, pop);
      sv('rect', { x: -74, y: -14, width: 148, height: 26, rx: 13 }, tag);
      sv('text', { y: 4 }, tag).textContent = (touch ? 'Tap' : 'Click') + ' to read \u2726';
      var dim = sv('g', { class: 'dim' }, pop);
      var bob = sv('g', { class: 'bob' }, dim);
      var icon = sv('g', { transform: 'translate(0 -22) scale(.92)' }, bob);
      drawParts(ICONS[p.id], icon);
      sv('text', { y: 18, class: 'name' }, dim).textContent = p.name;
      sv('text', { y: 35, class: 'year' }, dim).textContent = p.year;
      var seal = sv('g', { class: 'seal', transform: 'translate(72 -30)' }, pop);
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
    var motto = 'QUI CURIOSUS EST INVENIET \u00b7 VIAM INVENIAM AUT FACIAM \u00b7 ';
    return '<svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      // engraved corner flourishes and the title ribbon
      '<image href="' + ART + 'deco-corner.png" x="14" y="14" width="120" height="87" class="cv-art cfade"/>' +
      '<image href="' + ART + 'deco-corner.png" x="0" y="0" width="120" height="87" class="cv-art cfade" transform="translate(586 14) scale(-1 1)"/>' +
      '<image href="' + ART + 'deco-title.png" x="70" y="18" width="460" height="179" class="cv-art cfade"/>' +
      '<path id="cv-arc" d="M196 170Q304 157 420 122" fill="none"/>' +
      '<text class="cv-ribbon cfade" dy="5"><textPath href="#cv-arc" startOffset="50%" text-anchor="middle">ITINERARIUM \u00b7 DEBASHIS</textPath></text>' +
      // presenter
      '<text x="300" y="236" class="cv-script cfade" font-size="50" text-anchor="middle">Mr.</text>' +
      '<text x="300" y="274" class="cv-name cfade" text-anchor="middle">DEBASHIS MISHRA</text>' +
      '<text x="300" y="297" class="cv-small cfade" text-anchor="middle">AI ENGINEER \u00b7 SAMBALPUR TO VENICE</text>' +
      '<text x="300" y="330" class="cv-script cfade" font-size="30" text-anchor="middle">is proud to present</text>' +
      // the citadel: the Campanile, St Mark's, Lingaraj and the Rialto in one ink drawing
      '<image href="' + ART + 'citadel.png" x="12" y="350" width="576" height="410" class="cv-art cfade"/>' +
      // red ink floods the open piazza, carrying the title
      '<image href="' + ART + 'cover-blot.png" x="168" y="488" width="240" height="140" preserveAspectRatio="none" class="cfade"/>' +
      '<text x="288" y="556" class="cv-title1 cfade" text-anchor="middle">The Enchanted</text>' +
      '<text x="288" y="592" class="cv-title2 cfade" text-anchor="middle">MAP</text>' +
      // the motto flows along the bottom like a ribbon of words
      '<path id="cv-w1" d="M18 790C140 770 250 802 360 782S520 772 584 786" fill="none"/>' +
      '<text class="cv-motto cfade"><textPath href="#cv-w1">' + motto + motto + '</textPath></text>' +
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
    ['cv-arc', 'cv-w1'].forEach(function (id) {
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
    var nav = el('nav', 'map-nav ui-in');
    nav.setAttribute('aria-label', 'Journey');
    var prev = el('button', 'nav-step prev'), read = el('button', 'nav-read'), next = el('button', 'nav-step next');
    prev.type = read.type = next.type = 'button';
    prev.innerHTML = '<span aria-hidden="true">\u2039</span> Prev';
    next.innerHTML = 'Next <span aria-hidden="true">\u203a</span>';
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    read.addEventListener('click', function () { if (S.card) closeCard(); else arrive(current, true); });
    nav.appendChild(prev); nav.appendChild(read); nav.appendChild(next);
    ui.appendChild(fold); ui.appendChild(seals); ui.appendChild(hint); ui.appendChild(nav);
    root.appendChild(ui);
    document.body.appendChild(root);

    S = { root: root, view: view, board: board, ui: ui, hint: hint, count: count, slots: slots, parts: parts,
      me: makeActor(parts.actors, 'DEBASHIS', false), you: makeActor(parts.actors, 'YOU', true),
      cam: { s: 1, tx: 0, ty: 0, base: null, pan: false, zoomed: false }, walking: false, nav: { prev: prev, read: read, next: next }, card: null, letter: null, raf: 0 };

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
    markReady();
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
  // the place you stand on glows until you open its story
  function markReady() {
    if (!S) return;
    S.root.querySelectorAll('.place.ready').forEach(function (n) { n.classList.remove('ready'); });
    if (!S.card && !S.walking && !S.intro) BY[current].node.classList.add('ready');
    if (!S.walking && !S.intro) moveBeckon();
    updateNav();
  }
  function updateNav() {
    if (!S || !S.nav) return;
    var i = ORDER.indexOf(current), busy = S.walking || !!S.intro, n = S.nav;
    n.prev.disabled = busy || i <= 0;
    n.next.disabled = busy || i >= ORDER.length - 1;
    n.read.disabled = busy;
    if (i > 0) n.prev.setAttribute('aria-label', 'Previous stop: ' + BY[ORDER[i - 1]].name);
    if (i < ORDER.length - 1) n.next.setAttribute('aria-label', 'Next stop: ' + BY[ORDER[i + 1]].name);
    var label = S.walking ? 'Walking to ' + BY[S.target].name + '\u2026' : S.card ? 'Roll up the story' : 'Read the story \u2726';
    var place = BY[S.walking ? S.target : current].name;
    n.read.innerHTML = '<span class="n">' + ((S.walking ? ORDER.indexOf(S.target) : i) + 1) + ' / ' + ORDER.length + ' \u00b7 ' + place + '</span><span class="t">' + label + '</span>';
    n.read.classList.toggle('glow', !S.card && !busy);
  }
  function step(d) {
    var i = ORDER.indexOf(current) + d;
    if (i >= 0 && i < ORDER.length) walkTo(ORDER[i]);
  }
  function nextUnvisited() { for (var i = 0; i < ORDER.length; i++) if (!visited.has(ORDER[i])) return ORDER[i]; return null; }
  function moveBeckon() {
    var id = nextUnvisited(), b = S.parts.beckon;
    if (!id || id === current) { b.setAttribute('opacity', 0); return; }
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
    var NAV = 74, contain = Math.min(vw / W, (vh - NAV) / H);
    if (contain >= 0.42) { c.pan = false; c.s = contain * 0.98; c.tx = (vw - W * c.s) / 2; c.ty = (vh - NAV - H * c.s) / 2; }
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
    // while a story sheet covers the bottom of a phone, the map may slide up behind it
    var slack = c.slack || 0;
    c.ty = mh + slack <= vh ? (vh - mh) / 2 : Math.min(0, Math.max(vh - mh - slack, c.ty));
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
  function zoomTo(p, side, sheet) {
    var c = S.cam, vw = window.innerWidth, vh = window.innerHeight;
    var fx = (p.pin[0] + p.at[0]) / 2, fy = (p.pin[1] + p.at[1]) / 2;
    var sx, sy, factor;
    if (c.pan) { factor = 1.25; sx = vw / 2; sy = sheet === false ? vh * 0.5 : vh * 0.2; c.slack = sheet === false ? vh * 0.35 : vh * 0.6; }
    else {
      factor = Math.max(1.75, c.s / c.base.s);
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
    c.s = c.base.s; c.slack = 0;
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
    if (S.card) { S.skipHome = id !== current; closeCard().then(function () { walkTo(id); }); return; }
    if (id === current) { arrive(id, true); return; }
    S.walking = true; S.target = id;
    markReady();
    (isLocal(current, id) ? zoomPath(current, id) : zoomHome()).then(function () { startWalk(id); });
  }
  // short hops (the Odisha years, the southern isles) get a close-up camera
  function spanOf(a, b) {
    var A = BY[a], B = BY[b], xs = [A.pin[0], A.at[0], B.pin[0], B.at[0]], ys = [A.pin[1], A.at[1], B.pin[1], B.at[1]];
    return { x0: Math.min.apply(0, xs), x1: Math.max.apply(0, xs), y0: Math.min.apply(0, ys), y1: Math.max.apply(0, ys) };
  }
  function isLocal(a, b) { var r = spanOf(a, b); return r.x1 - r.x0 < 520 && r.y1 - r.y0 < 440; }
  function zoomPath(a, b) {
    var c = S.cam, r = spanOf(a, b), vw = window.innerWidth, vh = window.innerHeight;
    var x0 = r.x0 - 110, x1 = r.x1 + 110, y0 = r.y0 - 160, y1 = r.y1 + 80;
    var s = Math.max(c.base.s, Math.min(vw / (x1 - x0), (vh - 130) / (y1 - y0), c.base.s * 2.2));
    c.s = s; c.slack = 0;
    c.tx = vw / 2 - (x0 + x1) / 2 * s; c.ty = vh / 2 - (y0 + y1) / 2 * s;
    clampCam(); c.zoomed = true;
    applyCam(reduce ? 0 : 800);
    return wait(reduce ? 0 : 760);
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
      if (S.cam.pan) S.cam.base = { s: S.cam.base.s, tx: S.cam.tx, ty: S.cam.ty };
      markReady();
      arrive(id, !S.cam.pan);
    }
    S.raf = requestAnimationFrame(frame);
  }
  function arrive(id, open) {
    var p = BY[id], side = p.at[0] > 800 ? 'left' : 'right';
    zoomTo(p, side, open);
    if (!open) { setHint('Tap the glowing place to read its story'); return; }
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
    if ((e.key === 'Enter' || e.key === ' ') && !S.card && document.activeElement === document.body) { e.preventDefault(); arrive(current, true); }
  }

  // ---------- speech bubble ----------
  function showBubble() {
    var p = BY[current];
    var bx = p.at[0] + 10, by = p.at[1] - 118;
    var g = sv('g', { class: 'bubble', transform: 'translate(' + bx + ' ' + by + ')' }, S.parts.actors);
    var line2 = touch ? 'Tap the glowing place, or press Next' : 'Click a place, or press Next below';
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
    hideBubble();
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
    p.node.classList.add('active');
    markReady();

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
    S.root.querySelectorAll('.place.active').forEach(function (n) { n.classList.remove('active'); });
    var body = card.querySelector('.mcard-body'), bottom = card.querySelectorAll('.rod')[1];
    var h = body.getBoundingClientRect().height;
    anim(bottom, [{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-h + 10) + 'px)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.75,0)' });
    return anim(body, [{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.75,0)' })
      .then(function () { return anim(card, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); })
      .then(function () {
        card.remove();
        if (!S) return;
        markReady();
        var n = BY[current] && BY[current].node; if (n) n.focus({ preventScroll: true });
        if (!S.walking && !S.skipHome) zoomHome();
        S.skipHome = false;
      });
  }

  // ---------- the sealed letter ----------
  function showLetter() {
    if (!S || S.letter) return;
    var wrap = el('div', 'mletter');
    var box = el('div', 'mletter-box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'A sealed letter');
    box.appendChild(el('div', 'mc-seal on', 'D'));
    var pano = el('img', 'mletter-art'); pano.src = ART + 'finale-letter.png'; pano.alt = 'An opened letter with a wax seal, a quill and an inkpot'; box.appendChild(pano);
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
        var hint = n.classList.contains('map-hint') || n.classList.contains('map-nav');
        anim(n, [{ opacity: 0, transform: hint ? 'translate(-50%, 10px)' : 'translateY(-10px)' }, { opacity: 1, transform: hint ? 'translate(-50%, 0)' : 'none' }], { duration: 500, delay: i * 90, easing: EASE_OUT });
      });
      idleActors(true);
      anim(S.me.g, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
      anim(S.you.g, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, fill: 'both' });
      moveBeckon();
      S.intro = false;
      markReady();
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
