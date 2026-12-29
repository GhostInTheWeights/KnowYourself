// Sidereal (Vedic) planet positions: astronomy-engine for tropical positions,
// Lahiri (Chitrapaksha) ayanamsa, Rahu/Ketu as the mean lunar node.
(function (root) {
  const A = root.Astronomy || (typeof require === 'function' ? require('astronomy-engine') : null);

  const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
    'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati',
    'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana',
    'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];

  const norm = d => ((d % 360) + 360) % 360;
  const rad = d => d * Math.PI / 180;

  // Julian centuries (TT ~ UT here; the difference is far below a sign boundary concern) from J2000.
  const centuries = date => (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;

  // Mean Lahiri ayanamsa: 23°51'25.5" at J2000 (Swiss Ephemeris / Jagannatha Hora convention)
  // plus general precession in longitude.
  function ayanamsa(date) {
    const T = centuries(date);
    return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
  }

  // Nutation in longitude (degrees), short IAU series: good to ~0.5".
  function nutationLon(date) {
    const T = centuries(date);
    const om = rad(125.04452 - 1934.136261 * T);
    const L = rad(280.4665 + 36000.7698 * T);
    const Lp = rad(218.3165 + 481267.8813 * T);
    return (-17.20 * Math.sin(om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * om)) / 3600;
  }

  // Mean ascending node of the Moon, mean equinox of date (Meeus 47.7).
  function meanNode(date) {
    const T = centuries(date);
    return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441 - T * T * T * T / 60616000);
  }

  // Tropical apparent longitude, true equinox of date.
  function tropical(name, date) {
    if (name === 'Moon') return A.EclipticGeoMoon(date).lon;
    const v = A.GeoVector(A.Body[name], date, true);
    return A.Ecliptic(v).elon;
  }

  // Sidereal longitude (0..360). Nodes are mean-equinox values, so they use the mean ayanamsa only.
  function siderealLon(name, date) {
    if (name === 'Rahu') return norm(meanNode(date) - ayanamsa(date));
    if (name === 'Ketu') return norm(meanNode(date) + 180 - ayanamsa(date));
    return norm(tropical(name, date) - ayanamsa(date) - nutationLon(date));
  }

  function speed(name, date) {
    const h = 0.5 * 86400000;
    const a = siderealLon(name, new Date(date.getTime() - h));
    const b = siderealLon(name, new Date(date.getTime() + h));
    let d = b - a;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d; // degrees per day
  }

  function position(name, date) {
    const lon = siderealLon(name, date);
    const spd = speed(name, date);
    const sign = Math.floor(lon / 30);
    const nak = Math.floor(lon / (360 / 27));
    const pada = Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;
    return {
      name, lon, sign, deg: lon - sign * 30, speed: spd,
      retro: spd < 0, nakshatra: NAKSHATRAS[nak], pada,
    };
  }

  function positions(date) {
    const out = {};
    for (const p of PLANETS) out[p] = position(p, date);
    // Combustion (planet close to the Sun), classical orbs in degrees.
    const orb = { Mars: 17, Mercury: out.Mercury.retro ? 12 : 14, Jupiter: 11, Venus: out.Venus.retro ? 8 : 10, Saturn: 15, Moon: 12 };
    for (const p in orb) {
      let d = Math.abs(out[p].lon - out.Sun.lon);
      if (d > 180) d = 360 - d;
      out[p].combust = d < orb[p];
    }
    return out;
  }

  // Sign changes and retrograde stations of each planet between two dates (Moon sign changes skipped).
  function events(start, end, stepHours = 24) {
    const list = [];
    const step = stepHours * 3600000;
    for (const p of PLANETS) {
      if (p === 'Moon' || p === 'Ketu') continue;
      let t0 = start, s0 = Math.floor(siderealLon(p, t0) / 30), r0 = speed(p, t0) < 0;
      for (let t = start.getTime() + step; t <= end.getTime() + 1; t += step) {
        const t1 = new Date(Math.min(t, end.getTime()));
        const s1 = Math.floor(siderealLon(p, t1) / 30);
        const r1 = speed(p, t1) < 0;
        if (s1 !== s0) {
          const when = bisect(t0, t1, d => Math.floor(siderealLon(p, d) / 30) !== s0);
          list.push({ type: 'ingress', planet: p, from: s0, to: s1, date: when });
          if (p === 'Rahu') list.push({ type: 'ingress', planet: 'Ketu', from: (s0 + 6) % 12, to: (s1 + 6) % 12, date: when });
        }
        if (r1 !== r0 && p !== 'Rahu') {
          const when = bisect(t0, t1, d => (speed(p, d) < 0) !== r0);
          list.push({ type: r1 ? 'retro' : 'direct', planet: p, sign: s1, date: when });
        }
        t0 = t1; s0 = s1; r0 = r1;
      }
    }
    return list.sort((a, b) => a.date - b.date);
  }

  // First time in (a, b] at which test() becomes true, to ~1 minute.
  function bisect(a, b, test) {
    let lo = a.getTime(), hi = b.getTime();
    while (hi - lo > 60000) {
      const mid = (lo + hi) / 2;
      if (test(new Date(mid))) hi = mid; else lo = mid;
    }
    return new Date(hi);
  }

  const Ephem = { PLANETS, SIGNS, NAKSHATRAS, ayanamsa, siderealLon, position, positions, events };
  if (typeof module !== 'undefined' && module.exports) module.exports = Ephem;
  else root.Ephem = Ephem;
})(typeof window !== 'undefined' ? window : globalThis);
