// "Astrology, broken down": 20 points of the birth chart, each with what it stands for and the reason
// (its sign, degree and house) behind the reading.
// Sun to Pluto come from ephem.js / astronomy-engine, Chiron and the asteroids from asteroids.js (NASA JPL Horizons).
(function (root) {
  "use strict";
  var E = root.Ephem, D2R = Math.PI / 180, DAY = 86400000;
  var SIGNS = E.SIGNS;
  function norm(x) { return ((x % 360) + 360) % 360; }

  // What each sign contributes: a way of acting (doing), what it wants (need), how it comes across (adj), what it hides (shadow).
  var SIGN = [
    { doing: "taking the lead and starting things", need: "independence, courage and a challenge", adj: "bold, direct and quick", shadow: "anger and raw self-assertion" },
    { doing: "building slowly and staying steady", need: "stability, comfort and things that last", adj: "calm, grounded and patient", shadow: "appetite, pleasure and possessiveness" },
    { doing: "asking questions and sharing ideas", need: "variety, learning and good conversation", adj: "curious, witty and adaptable", shadow: "sharp words and a restless, divided mind" },
    { doing: "caring for people and protecting them", need: "closeness, family and emotional safety", adj: "caring, intuitive and protective", shadow: "deep neediness and strong moods" },
    { doing: "creating, performing and giving warmth", need: "recognition, joy and self-expression", adj: "warm, confident and generous", shadow: "the wish to be seen and admired" },
    { doing: "improving, organising and being useful", need: "order, skill and meaningful work", adj: "careful, precise and helpful", shadow: "a harsh inner critic and hidden sensuality" },
    { doing: "making peace and bringing people together", need: "fairness, beauty and partnership", adj: "charming, fair and diplomatic", shadow: "anger kept behind politeness" },
    { doing: "going deep and never giving up", need: "trust, honesty and emotional depth", adj: "intense, private and determined", shadow: "power, jealousy and desire" },
    { doing: "exploring, learning and aiming high", need: "freedom, truth and a bigger meaning", adj: "optimistic, frank and adventurous", shadow: "a wild streak that refuses to be tied down" },
    { doing: "working patiently towards long-term goals", need: "achievement, respect and responsibility", adj: "serious, capable and disciplined", shadow: "ambition and the wish for control" },
    { doing: "thinking differently and serving the group", need: "freedom, friendship and new ideas", adj: "original, independent and future-minded", shadow: "rebellion and the feeling of being an outsider" },
    { doing: "imagining, feeling and showing compassion", need: "connection, imagination and spiritual peace", adj: "gentle, dreamy and sensitive", shadow: "the urge to escape and to blur boundaries" }
  ];
  var GENERATION = " Everyone born around the same time shares this sign, so the house is the personal part.";

  // about: what the point stands for. why(sign): completes "Because your X is in <sign>, ..."
  var POINTS = [
    { key: "Sun", about: "Your core self and the light you came here to shine.", why: function (s) { return "you shine by " + s.doing + "."; } },
    { key: "Moon", about: "Your emotional heart and what helps you feel safe.", why: function (s) { return "you feel safe when you have " + s.need + "."; } },
    { key: "Rising", about: "How you meet the world and your first impression.", why: function (s) { return "people first see you as " + s.adj + "."; } },
    { key: "Mercury", about: "How you think, learn and speak your truth.", why: function (s) { return "your way of thinking and speaking is " + s.adj + "."; } },
    { key: "Venus", about: "What you love, what you value and how you receive.", why: function (s) { return "you love and value " + s.need + "."; } },
    { key: "Mars", about: "Your drive, your desire and how you take action.", why: function (s) { return "you go after what you want by " + s.doing + "."; } },
    { key: "Jupiter", about: "Where you grow, expand and find meaning.", why: function (s) { return "you grow by " + s.doing + "."; } },
    { key: "Saturn", about: "Your structure, your life lessons and your mastery.", why: function (s) { return "your lessons, and in time your mastery, are about " + s.need + "."; } },
    { key: "Uranus", gen: true, about: "Your awakening and where you break the mold.", why: function (s) { return "you break the mold by " + s.doing + "."; } },
    { key: "Neptune", gen: true, about: "Your dreams, your intuition and your link to spirit.", why: function (s) { return "you dream of " + s.need + "."; } },
    { key: "Pluto", gen: true, about: "Your power and your deepest transformations.", why: function (s) { return "your deepest changes are about " + s.need + "."; } },
    { key: "Chiron", about: "Your core wound and the medicine it becomes.", why: function (s) { return "your tender spot is around " + s.need + ". Healing it lets you help others with the same thing."; } },
    { key: "Ceres", about: "How you nurture and how you need to be nourished.", why: function (s) { return "you nurture by " + s.doing + ", and you feel nourished by " + s.need + "."; } },
    { key: "Pallas", about: "Your wisdom, strategy and creative intelligence.", why: function (s) { return "your way of solving problems is " + s.adj + "."; } },
    { key: "Juno", about: "Your commitment and what you need in a partner.", why: function (s) { return "you need a partner who is " + s.adj + "."; } },
    { key: "Vesta", about: "Your devotion and the sacred flame you tend.", why: function (s) { return "you are devoted to " + s.need + "."; } },
    { key: "North Node", also: "Rahu", about: "The growth your soul is reaching toward.", why: function (s) { return "you are growing toward " + s.need + "."; } },
    { key: "South Node", also: "Ketu", about: "The gifts and habits you carry from before.", why: function (s) { return "you already have a gift for " + s.doing + ", and can lean on it too much."; } },
    { key: "Midheaven", about: "Your calling, your reputation and your legacy.", why: function (s) { return "you become known for being " + s.adj + "."; } },
    { key: "Lilith", about: "Your untamed self and what you were taught to hide.", why: function (s) { return "you may have been taught to hide " + s.shadow + "."; } }
  ];

  // Tropical longitude from the ten-day table (hundredths of a degree), four-point interpolation.
  function asteroid(name, ms) {
    var T = root.Asteroids; if (!T) return null;
    var x = (ms - T.start) / (T.stepDays * DAY), i = Math.floor(x), u = x - i, a = T.table(name);
    if (i < 1 || i + 2 >= a.length) return null;
    var p = [a[i - 1], a[i], a[i + 1], a[i + 2]];
    return norm((-u * (u - 1) * (u - 2) / 6 * p[0] + (u + 1) * (u - 1) * (u - 2) / 2 * p[1] - (u + 1) * u * (u - 2) / 2 * p[2] + (u + 1) * u * (u - 1) / 6 * p[3]) / 100);
  }
  // Mean lunar apogee (mean Black Moon Lilith), projected from the Moon's orbit onto the ecliptic. Tropical.
  function lilith(T) {
    var apogee = 83.3532465 + 4069.0137287 * T - 0.01032 * T * T - T * T * T / 80053 + 180;
    var node = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T, w = (apogee - node) * D2R;
    return norm(node + Math.atan2(Math.sin(w) * Math.cos(5.1453964 * D2R), Math.cos(w)) / D2R);
  }

  // birth: UTC ms, lon: degrees east, asc: sidereal ascendant, ay: ayanamsa. Returns sidereal longitudes (null if unavailable).
  function compute(birth, lon, asc, ay) {
    var d = new Date(birth), t = root.Astronomy.MakeTime(d), T = t.tt / 36525, out = {};
    ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"].forEach(function (b) { out[b] = E.siderealLon(b, d); });
    ["Chiron", "Ceres", "Pallas", "Juno", "Vesta"].forEach(function (b) { var x = asteroid(b, birth); out[b] = x === null ? null : norm(x - ay); });
    out["North Node"] = E.siderealLon("Rahu", d); out["South Node"] = E.siderealLon("Ketu", d);
    var ramc = norm(root.Astronomy.SiderealTime(t) * 15 + lon) * D2R, eps = (23.4392911 - 0.0130042 * T) * D2R;
    out.Midheaven = norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / D2R - ay);
    out.Lilith = norm(lilith(T) - ay);
    out.Rising = asc;
    return out;
  }

  // zodiac: "vedic" (sidereal, same as the chart) or "western" (tropical = sidereal + ayanamsa). Whole-sign houses in both.
  function html(lons, ay, zodiac) {
    var shift = zodiac === "western" ? ay : 0, rising = Math.floor(norm(lons.Rising + shift) / 30);
    return POINTS.map(function (p) {
      var name = p.key + (p.also ? " <span class='muted'>(" + p.also + ")</span>" : "");
      if (lons[p.key] === null) return "<article><header><h3>" + name + "</h3></header><p class='about'>" + p.about + "</p><p>Not available: the asteroid table covers births from 1900 to 2050.</p></article>";
      var lon = norm(lons[p.key] + shift), s = Math.floor(lon / 30), h = ((s - rising + 12) % 12) + 1, deg = lon - s * 30, dd = Math.floor(deg), mm = Math.floor((deg - dd) * 60);
      return "<article><header><h3>" + name + "</h3><span class='place'>" + SIGNS[s] + " · House " + h + "</span></header><p class='about'>" + p.about + "</p>" +
        "<p><b>Because your " + p.key + (p.key === "Rising" ? " sign is " : " is in ") + SIGNS[s] + "</b> (" + dd + "°" + (mm < 10 ? "0" : "") + mm + "′), " + p.why(SIGN[s]) +
        (p.key === "Rising" ? " This sign becomes House 1, and every other house is counted from it." : " It is in House " + h + ", so you notice it most in " + root.Readings.HOUSES[h].short.toLowerCase().replace(/, ([^,]*)$/, " and $1") + ".") +
        (p.gen ? GENERATION : "") + "</p></article>";
    }).join("");
  }

  root.Points = { compute: compute, html: html };
})(window);
