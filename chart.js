// SVG rasi charts: North Indian (diamond, houses fixed) and South Indian (signs fixed).
(function (root) {
  const NS = 'http://www.w3.org/2000/svg';

  // North Indian house geometry on a 400x400 square: polygon, "House N" title spot (t),
  // planet label centre (c), sign-number spot (n), planet labels per line.
  const NORTH = {
    1: { poly: '200,0 100,100 200,200 300,100', t: [200, 56], c: [200, 108], n: [200, 182], per: 2 },
    2: { poly: '0,0 200,0 100,100', t: [100, 13], c: [100, 44], n: [100, 86], per: 2 },
    3: { poly: '0,0 100,100 0,200', t: [25, 60], c: [32, 104], n: [84, 100], per: 1 },
    4: { poly: '0,200 100,100 200,200 100,300', t: [100, 150], c: [100, 202], n: [182, 200], per: 2 },
    5: { poly: '0,200 100,300 0,400', t: [25, 260], c: [32, 304], n: [84, 300], per: 1 },
    6: { poly: '0,400 100,300 200,400', t: [100, 389], c: [100, 358], n: [100, 318], per: 2 },
    7: { poly: '200,400 100,300 200,200 300,300', t: [200, 252], c: [200, 306], n: [200, 220], per: 2 },
    8: { poly: '200,400 300,300 400,400', t: [300, 389], c: [300, 358], n: [300, 318], per: 2 },
    9: { poly: '400,400 300,300 400,200', t: [375, 260], c: [368, 304], n: [316, 300], per: 1 },
    10: { poly: '400,200 300,300 200,200 300,100', t: [300, 150], c: [300, 202], n: [218, 200], per: 2 },
    11: { poly: '400,200 300,100 400,0', t: [375, 60], c: [368, 104], n: [316, 100], per: 1 },
    12: { poly: '400,0 300,100 200,0', t: [300, 13], c: [300, 44], n: [300, 86], per: 2 },
  };

  // South Indian grid cell (col, row) for each sign index, Pisces top-left.
  const SOUTH = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];
  const SIGN_ABBR = ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'];

  function el(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  // items: array indexed by sign (0..11) of [{ text, cls, title }]
  // ascLabel marks house 1 ('Asc' for a birth chart, 'Rashi' when houses are counted from the Moon sign).
  function draw(svg, style, lagna, items, caption, ascLabel = 'Asc') {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '-2 -2 404 404');
    svg.appendChild(el('rect', { x: 0, y: 0, width: 400, height: 400, class: 'ch-bg' }));
    if (style === 'south') drawSouth(svg, lagna, items, caption, ascLabel);
    else drawNorth(svg, lagna, items, ascLabel);
  }

  function labels(svg, list, cx, cy, per, lh = 14) {
    const rows = [];
    for (let i = 0; i < list.length; i += per) rows.push(list.slice(i, i + per));
    const top = cy - ((rows.length - 1) * lh) / 2;
    rows.forEach((row, r) => {
      const t = el('text', { x: cx, y: top + r * lh, class: 'ch-pl', 'text-anchor': 'middle', 'dominant-baseline': 'middle' });
      row.forEach((it, i) => {
        const s = el('tspan', { class: it.cls || '' }, (i ? '  ' : '') + it.text);
        if (it.title) s.appendChild(el('title', {}, it.title));
        t.appendChild(s);
      });
      svg.appendChild(t);
    });
  }

  // Beginner-friendly title; house 1 also says what it is counted from (Asc or Rashi).
  function houseTitle(svg, h, x, y, ascLabel) {
    svg.appendChild(el('text', { x, y, class: 'ch-house-title' + (h === 1 ? ' first' : ''), 'text-anchor': 'middle', 'dominant-baseline': 'middle' },
      'House ' + h + (h === 1 ? ' · ' + ascLabel : '')));
  }

  function drawNorth(svg, lagna, items, ascLabel) {
    for (let h = 1; h <= 12; h++) {
      const g = NORTH[h];
      const sign = (lagna + h - 1) % 12;
      svg.appendChild(el('polygon', { points: g.poly, class: 'ch-house' + (h === 1 ? ' ch-lagna' : '') }));
      svg.appendChild(el('text', { x: g.n[0], y: g.n[1], class: 'ch-num', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, sign + 1));
      houseTitle(svg, h, g.t[0], g.t[1], ascLabel);
      const list = items[sign] || [];
      labels(svg, list, g.c[0], g.c[1], list.length > 5 ? g.per + 1 : g.per); // crowded: one more column, so the title stays clear
    }
  }

  function drawSouth(svg, lagna, items, caption, ascLabel) {
    for (let s = 0; s < 12; s++) {
      const [c, r] = SOUTH[s];
      const x = c * 100, y = r * 100;
      svg.appendChild(el('rect', { x, y, width: 100, height: 100, class: 'ch-house' + (s === lagna ? ' ch-lagna' : '') }));
      svg.appendChild(el('text', { x: x + 6, y: y + 15, class: 'ch-num' }, SIGN_ABBR[s]));
      if (s === lagna) {
        svg.appendChild(el('line', { x1: x + 70, y1: y, x2: x + 100, y2: y + 30, class: 'ch-ascline' }));
      }
      houseTitle(svg, ((s - lagna + 12) % 12) + 1, x + 50, y + 89, ascLabel);
      labels(svg, items[s] || [], x + 50, y + 50, 2);
    }
    svg.appendChild(el('rect', { x: 100, y: 100, width: 200, height: 200, class: 'ch-centre' }));
    if (caption) {
      caption.split('\n').forEach((line, i, a) =>
        svg.appendChild(el('text', { x: 200, y: 200 + (i - (a.length - 1) / 2) * 18, class: i ? 'ch-cap2' : 'ch-cap', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, line)));
    }
  }

  root.Chart = { draw };
})(window);
