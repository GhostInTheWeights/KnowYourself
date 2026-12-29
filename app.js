// Gochara transit reader: transit calculation and the written reading.
// The birth chart is supplied by kundli.js, calculated from date, time and place of birth.
(function () {
  const { PLANETS, SIGNS } = Ephem;
  const R = Readings;
  const $ = id => document.getElementById(id);
  const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const SLOWSET = ['Jupiter', 'Saturn'];
  const NODES = ['Rahu', 'Ketu'];
  const KEY = 'gochara.v1';

  // ---------- state ----------
  let state = { lagna: 0, house: {}, style: 'north', mode: 'date' }; // house: planet -> 1..12
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* storage unavailable */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } };

  const natalSign = p => state.house[p] ? (state.lagna + state.house[p] - 1) % 12 : null;
  const houseOfSign = s => ((s - state.lagna + 12) % 12) + 1;
  const fromMoon = s => natalSign('Moon') == null ? null : ((s - natalSign('Moon') + 12) % 12) + 1;
  const natalIn = h => PLANETS.filter(p => state.house[p] === h);

  // ---------- birth chart (from the Birth chart tab) ----------
  const hasChart = () => PLANETS.every(p => state.house[p]);

  function renderBirth() {
    const ok = hasChart();
    $('needChart').hidden = ok;
    $('transitBody').hidden = !ok;
    if (ok) $('birthInfo').innerHTML = `<b></b> · ${SIGNS[state.lagna]} ascendant · Moon in ${SIGNS[natalSign('Moon')]}`;
    if (ok) $('birthInfo').firstChild.textContent = state.from;
  }

  function natalItems() {
    const items = Array.from({ length: 12 }, () => []);
    for (const p of PLANETS) {
      const s = natalSign(p);
      if (s != null) items[s].push({ text: R.PLANETS[p].abbr, cls: SLOWSET.includes(p) ? 'slow' : NODES.includes(p) ? 'node' : '', title: p + ' (natal)' });
    }
    return items;
  }

  function drawBirth(svg) {
    Chart.draw(svg, state.style, state.lagna, natalItems(), 'Birth chart\nLagna: ' + SIGNS[state.lagna]);
  }

  // ---------- date handling ----------
  const pad = n => String(n).padStart(2, '0');
  const tz = () => parseFloat($('tzIn').value);
  const toUTC = (y, m, d, hh, mm) => new Date(Date.UTC(y, m - 1, d, hh, mm) - tz() * 3600000);
  const localParts = date => { const t = new Date(date.getTime() + tz() * 3600000); return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), hh: t.getUTCHours(), mm: t.getUTCMinutes() }; };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDay = date => { const p = localParts(date); return `${p.d} ${MON[p.m]} ${p.y}`; };
  const fmtFull = date => { const p = localParts(date); return `${fmtDay(date)}, ${pad(p.hh)}:${pad(p.mm)}`; };

  function initDates() {
    const now = new Date();
    $('dateIn').value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    $('monthIn').value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
    setMode(state.mode || 'date');
    $('modeSeg').querySelectorAll('button').forEach(b => b.onclick = () => { setMode(b.dataset.mode); save(); });
  }
  function setMode(m) {
    state.mode = m;
    $('modeSeg').querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
    $('dateField').classList.toggle('hidden', m !== 'date');
    $('monthField').classList.toggle('hidden', m !== 'month');
  }

  // ---------- calculation ----------
  let calc = null; // last result
  let snapIdx = 0;

  function calculate() {
    if (!hasChart()) return;
    const [hh, mm] = ($('timeIn').value || '12:00').split(':').map(Number);
    let days = [], label, events = [];
    if (state.mode === 'date') {
      const [y, m, d] = $('dateIn').value.split('-').map(Number);
      if (!y) return alert('Please choose a date.');
      days = [toUTC(y, m, d, hh, mm)];
      label = fmtFull(days[0]);
    } else {
      const [y, m] = $('monthIn').value.split('-').map(Number);
      if (!y) return alert('Please choose a month.');
      const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
      for (let d = 1; d <= n; d++) days.push(toUTC(y, m, d, hh, mm));
      label = `${MON[m - 1]} ${y}`;
      events = Ephem.events(toUTC(y, m, 1, 0, 0), toUTC(y, m + 1, 1, 0, 0), 12);
    }
    const daily = days.map(d => Ephem.positions(d));
    const month = state.mode === 'month';
    const snaps = month ? [0, 14, days.length - 1].map(i => ({ i, date: days[i], pos: daily[i] })) : [{ i: 0, date: days[0], pos: daily[0] }];
    // Stays: consecutive days a planet spends in one sign.
    const stays = {};
    for (const p of PLANETS) {
      if (month && p === 'Moon') continue;
      stays[p] = [];
      daily.forEach((pos, i) => {
        const last = stays[p][stays[p].length - 1];
        if (last && last.sign === pos[p].sign) last.to = i;
        else stays[p].push({ sign: pos[p].sign, from: i, to: i });
      });
    }
    calc = { month, label, days, daily, snaps, stays, events, mid: snaps[month ? 1 : 0] };
    snapIdx = month ? 1 : 0;
    render();
  }

  // ---------- rendering ----------
  function render() {
    if (!calc) return;
    $('results').classList.remove('hidden');
    drawBirth($('birthChart2'));
    const seg = $('snapSeg');
    seg.classList.toggle('hidden', !calc.month);
    if (calc.month) {
      seg.innerHTML = calc.snaps.map((s, i) => `<button data-i="${i}" class="${i === snapIdx ? 'active' : ''}">${fmtDay(s.date)}</button>`).join('');
      seg.querySelectorAll('button').forEach(b => b.onclick = () => { snapIdx = +b.dataset.i; render(); });
    }
    const snap = calc.snaps[snapIdx];
    $('transitTitle').textContent = 'Transit chart · ' + fmtFull(snap.date);
    drawTransit(snap);
    renderTable(snap);
    $('eventsCard').classList.toggle('hidden', !calc.month);
    if (calc.month) renderEvents();
    renderSummary();
    renderHouses();
  }

  function drawTransit(snap) {
    const items = Array.from({ length: 12 }, () => []);
    for (const p of PLANETS) {
      const x = snap.pos[p];
      const cls = x.retro && !NODES.includes(p) ? 'retro' : SLOWSET.includes(p) ? 'slow' : NODES.includes(p) ? 'node' : '';
      const tag = (x.retro && !NODES.includes(p) ? 'R' : '') + (x.combust ? 'c' : '');
      items[x.sign].push({ text: `${R.PLANETS[p].abbr} ${Math.floor(x.deg)}°${tag}`, cls, title: `${p} ${SIGNS[x.sign]} ${dms(x.deg)}${x.retro ? ' retrograde' : ''}${x.combust ? ', combust' : ''}` });
    }
    const p = localParts(snap.date);
    Chart.draw($('transitChart'), state.style, state.lagna, items, `Transit\n${p.d} ${MON[p.m]} ${p.y}`);
  }

  const dms = deg => { const d = Math.floor(deg), m = Math.floor((deg - d) * 60); return `${d}°${pad(m)}′`; };

  function renderTable(snap) {
    const moon = natalSign('Moon') != null;
    let h = `<tr><th>Planet</th><th>Sign</th><th>Degree</th><th>Nakshatra</th><th>House from Asc</th>${moon ? '<th>From natal Moon</th>' : ''}<th>Motion</th><th>Natal house</th></tr>`;
    for (const p of PLANETS) {
      const x = snap.pos[p];
      const fm = fromMoon(x.sign);
      const good = R.GOOD_FROM_MOON[p].includes(fm);
      const motion = NODES.includes(p) ? '<span class="muted">always retro (mean node)</span>' : x.retro ? '<span class="mixed">Retrograde</span>' : 'Direct';
      h += `<tr><td>${p} <span class="muted">${R.PLANETS[p].hindi}</span></td><td>${SIGNS[x.sign]}</td><td>${dms(x.deg)}</td><td>${x.nakshatra} ${x.pada}</td>` +
        `<td>${ORD(houseOfSign(x.sign))}</td>${moon ? `<td class="${good ? 'good' : 'bad'}">${ORD(fm)}</td>` : ''}<td>${motion}${x.combust ? ' <span class="muted">· combust</span>' : ''}</td>` +
        `<td>${state.house[p] ? ORD(state.house[p]) : '<span class="muted">–</span>'}</td></tr>`;
    }
    $('posTable').innerHTML = h;
  }

  function renderEvents() {
    const evs = calc.events;
    const li = evs.map(e => {
      if (e.type === 'ingress') return `<li><b>${fmtFull(e.date)}</b> — ${e.planet} moves from ${SIGNS[e.from]} into <b>${SIGNS[e.to]}</b> (your ${ORD(houseOfSign(e.to))} house: ${R.HOUSES[houseOfSign(e.to)].short.toLowerCase()})</li>`;
      return `<li><b>${fmtFull(e.date)}</b> — ${e.planet} turns <b>${e.type === 'retro' ? 'retrograde' : 'direct'}</b> in ${SIGNS[e.sign]} (your ${ORD(houseOfSign(e.sign))} house)</li>`;
    });
    $('events').innerHTML = (li.length ? `<ul>${li.join('')}</ul>` : '<p class="muted">No sign changes or retrograde stations this month (besides the Moon).</p>') +
      '<p class="muted">The Moon passes through all 12 signs roughly every 27 days, so it is left out of the monthly list.</p>';
  }

  // ---------- reading ----------
  function sadeSati(sign) {
    const fm = fromMoon(sign);
    if (fm === 12) return { phase: 'first phase (rising)', text: 'Saturn is in the 12th from your Moon: the first 2½-year phase of Sade Sati. Traditionally associated with expenses, sleep, travel and a slow loosening of old structures.' };
    if (fm === 1) return { phase: 'peak phase', text: 'Saturn is over your natal Moon sign: the peak phase of Sade Sati. Traditionally a time of emotional pressure, responsibility and deep restructuring that rewards patience and discipline.' };
    if (fm === 2) return { phase: 'last phase (setting)', text: 'Saturn is in the 2nd from your Moon: the final phase of Sade Sati. Traditionally finances, family and speech need care while the period winds down.' };
    return null;
  }

  function gocharaNote(p, sign) {
    const fm = fromMoon(sign);
    if (fm == null) return '';
    if (p === 'Saturn') {
      const ss = sadeSati(sign);
      if (ss) return `<p><span class="tag bad">Sade Sati · ${ss.phase}</span> ${ss.text}</p>`;
      if (fm === 8) return '<p><span class="tag bad">Ashtama Shani</span> Saturn in the 8th from your Moon is traditionally one of its hardest transits: health, delays and obstacles need patience and caution.</p>';
      if (fm === 4) return '<p><span class="tag mixed">Kantaka / Ardhashtama Shani</span> Saturn in the 4th from your Moon traditionally burdens home, peace of mind and comforts.</p>';
    }
    const good = R.GOOD_FROM_MOON[p].includes(fm);
    return `<p><span class="tag ${good ? 'good' : 'mixed'}">${ORD(fm)} from Moon</span> Counted from your Moon sign (${SIGNS[natalSign('Moon')]}), this is the ${ORD(fm)} house — classically ${good ? 'a favourable' : 'a less favourable'} position for ${p} in gochara (transit) astrology.</p>`;
  }

  function contactNotes(p, h) {
    const out = [];
    for (const q of natalIn(h)) {
      let t;
      if (p === q && p === 'Jupiter') t = 'Jupiter return: transit Jupiter is back in the sign it occupied at your birth. Traditionally the start of a new 12-year cycle of growth and learning.';
      else if (p === q && p === 'Saturn') t = 'Saturn return: transit Saturn is back where it was at your birth (roughly every 29–30 years). Traditionally a milestone of maturity, responsibility and life restructuring.';
      else if (p === q && NODES.includes(p)) t = `Nodal return: transit ${p} is back in its birth sign (about every 18½ years). Traditionally a turning point in desires and direction.`;
      else if (p === q) t = `${p} is passing over its own birth position: its themes (${R.PLANETS[p].karaka}) are refreshed.`;
      else if (p === 'Saturn' && q === 'Moon') t = 'Saturn over your natal Moon is the heart of Sade Sati: the mind is under pressure, responsibilities grow and patience is tested.';
      else if (NODES.includes(p) && (q === 'Sun' || q === 'Moon')) t = `${p} over your natal ${q} is traditionally an "eclipse-like" (grahan) contact: ${q === 'Sun' ? 'confidence, father and authority' : 'mind, emotions and mother'} may feel clouded or intensified.`;
      else t = `Transit ${p} ${R.CONTACT[p]} your natal ${q} — that is, ${q}'s significations: ${R.PLANETS[q].karaka}.`;
      out.push(`<p>↳ ${t}</p>`);
    }
    return out.join('');
  }

  function transitBlock(p, stay, h) {
    const pos = calc.daily[Math.floor((stay.from + stay.to) / 2)][p];
    const sign = stay.sign;
    const kind = SLOWSET.includes(p) ? 'slow' : NODES.includes(p) ? 'node' : '';
    let when = '';
    if (calc.month) {
      const n = calc.days.length;
      if (stay.from === 0 && stay.to === n - 1) when = 'all month';
      else if (stay.from === 0) when = `until about ${fmtDay(calc.days[stay.to])}`;
      else if (stay.to === n - 1) when = `from about ${fmtDay(calc.days[stay.from])}`;
      else when = `${fmtDay(calc.days[stay.from])} – ${fmtDay(calc.days[stay.to])}`;
    }
    const main = R.SLOW[p] ? R.SLOW[p][h] : `${R.FAST[p]} Here that means: ${R.HOUSES[h].short.toLowerCase()}.`;
    let extra = '';
    if (pos.retro && !NODES.includes(p)) extra += `<p><span class="tag mixed">Retrograde</span> Traditionally a retrograde ${p} turns its effects inward: revisiting, reviewing and finishing old matters; results may feel delayed or intensified.</p>`;
    if (pos.combust) extra += `<p><span class="tag mixed">Combust</span> ${p} is close to the Sun, so its significations are traditionally weakened or overshadowed for now.</p>`;
    return `<div class="tr ${kind}"><p><b>${p}</b> <span class="muted">(${R.PLANETS[p].hindi}, ${R.PLANETS[p].nature}) in ${SIGNS[sign]} ${dms(pos.deg)}${when ? ' · ' + when : ''}</span></p>` +
      `<p>${main}</p>${gocharaNote(p, sign)}${contactNotes(p, h)}${extra}</div>`;
  }

  // Graha drishti (special aspects) of Mars, Jupiter and Saturn, plus the 7th aspect, onto house h.
  function aspectsOn(h, pos) {
    const asp = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };
    const out = [];
    for (const p in asp) {
      const from = houseOfSign(pos[p].sign);
      const n = ((h - from + 12) % 12) + 1;
      if (asp[p].includes(n)) out.push(`${p} (from your ${ORD(from)} house, its ${ORD(n)} aspect)`);
    }
    return out;
  }

  function renderHouses() {
    const pos = calc.mid.pos;
    const html = [];
    for (let h = 1; h <= 12; h++) {
      const sign = (state.lagna + h - 1) % 12;
      const natal = natalIn(h);
      const blocks = [], names = [];
      for (const p in calc.stays) {
        for (const st of calc.stays[p]) if (st.sign === sign) { blocks.push(transitBlock(p, st, h)); names.push(p); }
      }
      const asp = aspectsOn(h, pos);
      const natalTxt = natal.length
        ? natal.map(q => `<b>${q}</b> (${R.PLANETS[q].karaka})`).join('; ')
        : '<span class="muted">none — the house is read through its sign lord and transits</span>';
      html.push(`<details class="house" open><summary><span class="hnum">${ORD(h)} house</span><span class="hsign">${SIGNS[sign]}</span>` +
        `<span class="hsum">${R.HOUSES[h].name} · ${R.HOUSES[h].short}</span>` +
        `<span class="muted">· natal: ${natal.join(', ') || '–'} · now: ${[...new Set(names)].join(', ') || '–'}</span></summary>` +
        `<div class="hbody"><p>${R.HOUSES[h].text}</p>` +
        `<p><b>At birth:</b> ${natalTxt}</p>` +
        (blocks.length ? `<p><b>Transiting ${calc.month ? 'this month' : 'now'}:</b></p>${blocks.join('')}` : `<p><b>Transiting ${calc.month ? 'this month' : 'now'}:</b> <span class="muted">no planet${calc.month ? ' (the Moon still passes through for ~2 days)' : ''}.</span></p>`) +
        (asp.length ? `<p class="muted">Aspected by ${asp.join(', ')}.</p>` : '') +
        `</div></details>`);
    }
    $('houses').innerHTML = html.join('');
    $('expandBtn').textContent = 'Collapse all';
  }

  function renderSummary() {
    const pos = calc.mid.pos;
    const hasMoon = natalSign('Moon') != null;
    const items = [];
    const when = calc.month ? ` (mid-month, ${fmtDay(calc.mid.date)})` : '';
    items.push(`Ascendant <b>${SIGNS[state.lagna]}</b>${hasMoon ? `, Moon sign (Janma Rashi) <b>${SIGNS[natalSign('Moon')]}</b>` : ' — natal Moon not entered, so Moon-based readings are skipped'}.`);

    // Saturn
    const sa = pos.Saturn, saH = houseOfSign(sa.sign);
    let saTxt = `Saturn${when} is in ${SIGNS[sa.sign]}, your <b>${ORD(saH)} house</b> (${R.HOUSES[saH].short.toLowerCase()})${sa.retro ? ', retrograde' : ''}.`;
    if (hasMoon) {
      const ss = sadeSati(sa.sign), fm = fromMoon(sa.sign);
      saTxt += ss ? ` <span class="tag bad">Sade Sati · ${ss.phase}</span>` : fm === 8 ? ' <span class="tag bad">Ashtama Shani</span>' : fm === 4 ? ' <span class="tag mixed">Kantaka Shani</span>' : ' Not in Sade Sati.';
    }
    items.push(saTxt);

    // Jupiter
    const ju = pos.Jupiter, juH = houseOfSign(ju.sign);
    let juTxt = `Jupiter is in ${SIGNS[ju.sign]}, your <b>${ORD(juH)} house</b> (${R.HOUSES[juH].short.toLowerCase()})${ju.retro ? ', retrograde' : ''}`;
    if ([1, 2, 5, 7, 9, 11].includes(juH)) juTxt += ' <span class="tag good">supportive from ascendant</span>';
    else juTxt += ' <span class="tag mixed">testing from ascendant</span>';
    if (hasMoon) {
      const fm = fromMoon(ju.sign), good = R.GOOD_FROM_MOON.Jupiter.includes(fm);
      juTxt += `; ${ORD(fm)} from your Moon <span class="tag ${good ? 'good' : 'mixed'}">${good ? 'favourable gochara' : 'less favourable gochara'}</span>`;
    }
    items.push(juTxt + '.');

    // Nodes
    const raH = houseOfSign(pos.Rahu.sign), keH = houseOfSign(pos.Ketu.sign);
    const key = Math.min(raH, keH) + '-' + Math.max(raH, keH);
    items.push(`Rahu in your ${ORD(raH)} house, Ketu in your ${ORD(keH)}. ${R.AXIS[key]}`);

    // Retrogrades and returns
    const retro = PLANETS.filter(p => !NODES.includes(p) && pos[p].retro);
    const stations = calc.events.filter(e => e.type !== 'ingress').map(e => `${e.planet} ${e.type === 'retro' ? 'turns retrograde' : 'turns direct'} ${fmtDay(e.date)}`);
    items.push(`Retrograde${when}: ${retro.join(', ') || 'none (besides the nodes)'}.${stations.length ? ' Stations this month: ' + stations.join('; ') + '.' : ''}`);
    const returns = ['Jupiter', 'Saturn', 'Rahu'].filter(p => natalSign(p) === pos[p].sign);
    if (returns.length) items.push(`<span class="tag mixed">Return</span> ${returns.join(', ')} ${returns.length > 1 ? 'are' : 'is'} back in ${returns.length > 1 ? 'their' : 'its'} birth sign — a classic milestone transit.`);

    // Most active houses
    const weight = { Saturn: 3, Jupiter: 3, Rahu: 2, Ketu: 2, Mars: 1, Sun: .5, Mercury: .5, Venus: .5, Moon: 0 };
    const score = {};
    for (const p of PLANETS) {
      const h = houseOfSign(pos[p].sign);
      score[h] = (score[h] || 0) + weight[p] + (natalIn(h).length ? .5 * weight[p] : 0);
    }
    const top = Object.keys(score).filter(h => score[h] > 0).sort((a, b) => score[b] - score[a]).slice(0, 3)
      .map(h => `<b>${ORD(+h)}</b> (${R.HOUSES[h].short.toLowerCase()})`);
    const contacts = [];
    for (const p of ['Saturn', 'Jupiter', 'Rahu', 'Ketu']) for (const q of natalIn(houseOfSign(pos[p].sign))) if (p !== q) contacts.push(`${p} over natal ${q}`);

    let themes = `<p><b>Main focus${calc.month ? ' this month' : ''}:</b> the ${top.join(', ')} houses carry the most transit weight` +
      (contacts.length ? `, with key contacts: ${contacts.join(', ')}.` : '.') + '</p>';
    if (calc.month) {
      const ing = calc.events.filter(e => e.type === 'ingress' && e.planet !== 'Ketu').map(e => `${e.planet} → ${SIGNS[e.to]} (${ORD(houseOfSign(e.to))} house) on ${fmtDay(e.date)}`);
      themes += `<p><b>Shifts:</b> ${ing.length ? ing.join('; ') : 'no planet changes sign this month apart from the Moon'}.</p>`;
    }
    $('summary').innerHTML = `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>${themes}`;
  }

  // ---------- wiring ----------
  function setStyle(s) {
    state.style = s; save();
    document.querySelectorAll('.style-seg button').forEach(b => { b.classList.toggle('active', b.dataset.style === s); b.setAttribute('aria-pressed', b.dataset.style === s); });
    render();
    if (window.Kundli) Kundli.setStyle(s);
  }

  // Used by kundli.js: copy a computed birth chart into the transit reader.
  window.Gochara = {
    style: () => state.style || 'north',
    setChart(lagna, house, from) {
      state.lagna = lagna; state.house = Object.assign({}, house); state.from = from || '';
      save(); renderBirth(); render();
    },
  };
  document.querySelectorAll('.style-seg button').forEach(b => b.onclick = () => setStyle(b.dataset.style));
  $('calcBtn').onclick = () => { calculate(); $('results').scrollIntoView({ behavior: 'smooth' }); };
  $('expandBtn').onclick = () => {
    const all = [...document.querySelectorAll('details.house')];
    const open = all.some(d => d.open);
    all.forEach(d => d.open = !open);
    $('expandBtn').textContent = open ? 'Expand all' : 'Collapse all';
  };

  renderBirth();
  initDates();
  setStyle(state.style || 'north');
})();
