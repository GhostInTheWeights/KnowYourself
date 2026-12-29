// Birth chart (birth details → lagna chart, dasha, predictions), Rashifal (day / month / year by Moon sign),
// and the tab shell that joins them with the Gochara transit reader in app.js.
// Positions come from ephem.js, so all three tabs agree with each other.
(function () {
  "use strict";
  var A = window.Astronomy, E = window.Ephem, G = window.Gochara;
  var RASHI = ["Mesha","Vrishabha","Mithuna","Karka","Simha","Kanya","Tula","Vrischika","Dhanu","Makara","Kumbha","Meena"];
  var RASHI_EN = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
  var RASHI_LORD = ["Mars","Venus","Mercury","Moon","Sun","Mercury","Venus","Mars","Jupiter","Saturn","Saturn","Jupiter"];
  var NAK = E.NAKSHATRAS;
  var DASHA_LORD = ["Ketu","Venus","Sun","Moon","Mars","Rahu","Jupiter","Saturn","Mercury"];
  var DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
  var GRAHA = [["Sun","Surya","Su"],["Moon","Chandra","Mo"],["Mars","Mangal","Ma"],["Mercury","Budha","Me"],["Jupiter","Guru","Ju"],["Venus","Shukra","Ve"],["Saturn","Shani","Sa"],["Rahu","Rahu","Ra"],["Ketu","Ketu","Ke"]];
  var TITHI = ["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi"];
  var VARA = [["Ravivar","Sun"],["Somvar","Moon"],["Mangalvar","Mars"],["Budhvar","Mercury"],["Guruvar","Jupiter"],["Shukravar","Venus"],["Shanivar","Saturn"]];
  var ORD = ["1st","2nd","3rd","4th","5th","6th","7th","8th","9th","10th","11th","12th"];
  var HOUSE_THEME = ["yourself and your health","money, food and speech","courage, effort and siblings","home, mother and peace of mind","children, learning and creativity","work, debts and daily routines","marriage and partnerships","sudden change and hidden matters","luck, teachers and long journeys","career and reputation","gains, friends and wishes","expenses, rest and retreat"];
  // Classical gochara: houses from the natal Moon where each graha gives good results.
  var GOOD = { Sun:[3,6,10,11], Moon:[1,3,6,7,10,11], Mars:[3,6,11], Mercury:[2,4,6,8,10,11], Jupiter:[2,5,7,9,11], Venus:[1,2,3,4,5,8,9,11,12], Saturn:[3,6,11], Rahu:[3,6,10,11], Ketu:[3,6,10,11] };
  var MOON_TEXT = [
    "The Moon is in your own sign today, which tends to bring comfort, appetite and a settled mood. A good day to look after yourself and be seen.",
    "The Moon is in your 2nd house. Watch small expenses and sharp words at home. Keep meals simple and avoid lending money today.",
    "The Moon is in your 3rd house, a favourable spot. Energy and confidence run high, short trips and conversations go well, and efforts you start now get support.",
    "The Moon is in your 4th house. The mind can feel restless about home or family matters. Keep the day quiet and put off arguments with relatives.",
    "The Moon is in your 5th house. Thoughts scatter easily and plans may need a second look. Favour study and creative work over big decisions.",
    "The Moon is in your 6th house, a favourable spot. You get on top of pending work, health routines hold, and rivals lose ground.",
    "The Moon is in your 7th house, a favourable spot. Company is pleasant, partners are helpful, and meetings, travel and good food are all well starred.",
    "This is Chandrashtama: the Moon is in your 8th house, the most delicate position of the month. Go gently, postpone new beginnings and important talks, and rest well.",
    "The Moon is in your 9th house. Things move slower than you would like and elders may disagree with you. A good day for prayer, reading and patience.",
    "The Moon is in your 10th house, a favourable spot. Work gets noticed, tasks finish on time, and it is a good day to ask for what you have earned.",
    "The Moon is in your 11th house, the best position for gains. Friends help, money matters ease, and a wish may move forward.",
    "The Moon is in your 12th house. Energy is low and spending rises. Sleep early, avoid new commitments, and use the day to clear old tasks."
  ];
  var CITIES = "New Delhi, India|28.6139|77.2090|Asia/Kolkata;Mumbai, Maharashtra|19.0760|72.8777|Asia/Kolkata;Bengaluru, Karnataka|12.9716|77.5946|Asia/Kolkata;Chennai, Tamil Nadu|13.0827|80.2707|Asia/Kolkata;Kolkata, West Bengal|22.5726|88.3639|Asia/Kolkata;Hyderabad, Telangana|17.3850|78.4867|Asia/Kolkata;Pune, Maharashtra|18.5204|73.8567|Asia/Kolkata;Ahmedabad, Gujarat|23.0225|72.5714|Asia/Kolkata;Jaipur, Rajasthan|26.9124|75.7873|Asia/Kolkata;Lucknow, Uttar Pradesh|26.8467|80.9462|Asia/Kolkata;Kanpur, Uttar Pradesh|26.4499|80.3319|Asia/Kolkata;Nagpur, Maharashtra|21.1458|79.0882|Asia/Kolkata;Indore, Madhya Pradesh|22.7196|75.8577|Asia/Kolkata;Bhopal, Madhya Pradesh|23.2599|77.4126|Asia/Kolkata;Patna, Bihar|25.5941|85.1376|Asia/Kolkata;Surat, Gujarat|21.1702|72.8311|Asia/Kolkata;Vadodara, Gujarat|22.3072|73.1812|Asia/Kolkata;Rajkot, Gujarat|22.3039|70.8022|Asia/Kolkata;Varanasi, Uttar Pradesh|25.3176|82.9739|Asia/Kolkata;Prayagraj, Uttar Pradesh|25.4358|81.8463|Asia/Kolkata;Agra, Uttar Pradesh|27.1767|78.0081|Asia/Kolkata;Meerut, Uttar Pradesh|28.9845|77.7064|Asia/Kolkata;Noida, Uttar Pradesh|28.5355|77.3910|Asia/Kolkata;Gurugram, Haryana|28.4595|77.0266|Asia/Kolkata;Chandigarh|30.7333|76.7794|Asia/Kolkata;Amritsar, Punjab|31.6340|74.8723|Asia/Kolkata;Ludhiana, Punjab|30.9010|75.8573|Asia/Kolkata;Dehradun, Uttarakhand|30.3165|78.0322|Asia/Kolkata;Haridwar, Uttarakhand|29.9457|78.1642|Asia/Kolkata;Shimla, Himachal Pradesh|31.1048|77.1734|Asia/Kolkata;Srinagar, Jammu and Kashmir|34.0837|74.7973|Asia/Kolkata;Jammu, Jammu and Kashmir|32.7266|74.8570|Asia/Kolkata;Jodhpur, Rajasthan|26.2389|73.0243|Asia/Kolkata;Udaipur, Rajasthan|24.5854|73.7125|Asia/Kolkata;Gwalior, Madhya Pradesh|26.2183|78.1828|Asia/Kolkata;Jabalpur, Madhya Pradesh|23.1815|79.9864|Asia/Kolkata;Ujjain, Madhya Pradesh|23.1765|75.7885|Asia/Kolkata;Raipur, Chhattisgarh|21.2514|81.6296|Asia/Kolkata;Ranchi, Jharkhand|23.3441|85.3096|Asia/Kolkata;Bhubaneswar, Odisha|20.2961|85.8245|Asia/Kolkata;Guwahati, Assam|26.1445|91.7362|Asia/Kolkata;Siliguri, West Bengal|26.7271|88.3953|Asia/Kolkata;Imphal, Manipur|24.8170|93.9368|Asia/Kolkata;Shillong, Meghalaya|25.5788|91.8933|Asia/Kolkata;Gangtok, Sikkim|27.3389|88.6065|Asia/Kolkata;Nashik, Maharashtra|19.9975|73.7898|Asia/Kolkata;Aurangabad, Maharashtra|19.8762|75.3433|Asia/Kolkata;Kolhapur, Maharashtra|16.7050|74.2433|Asia/Kolkata;Panaji, Goa|15.4909|73.8278|Asia/Kolkata;Mysuru, Karnataka|12.2958|76.6394|Asia/Kolkata;Mangaluru, Karnataka|12.9141|74.8560|Asia/Kolkata;Udupi, Karnataka|13.3409|74.7421|Asia/Kolkata;Hubballi, Karnataka|15.3647|75.1240|Asia/Kolkata;Belagavi, Karnataka|15.8497|74.4977|Asia/Kolkata;Visakhapatnam, Andhra Pradesh|17.6868|83.2185|Asia/Kolkata;Vijayawada, Andhra Pradesh|16.5062|80.6480|Asia/Kolkata;Tirupati, Andhra Pradesh|13.6288|79.4192|Asia/Kolkata;Coimbatore, Tamil Nadu|11.0168|76.9558|Asia/Kolkata;Madurai, Tamil Nadu|9.9252|78.1198|Asia/Kolkata;Tiruchirappalli, Tamil Nadu|10.7905|78.7047|Asia/Kolkata;Puducherry|11.9416|79.8083|Asia/Kolkata;Thiruvananthapuram, Kerala|8.5241|76.9366|Asia/Kolkata;Kochi, Kerala|9.9312|76.2673|Asia/Kolkata;Kozhikode, Kerala|11.2588|75.7804|Asia/Kolkata;Kathmandu, Nepal|27.7172|85.3240|Asia/Kathmandu;Colombo, Sri Lanka|6.9271|79.8612|Asia/Colombo;Dhaka, Bangladesh|23.8103|90.4125|Asia/Dhaka;Karachi, Pakistan|24.8607|67.0011|Asia/Karachi;Lahore, Pakistan|31.5204|74.3587|Asia/Karachi;Dubai, UAE|25.2048|55.2708|Asia/Dubai;Doha, Qatar|25.2854|51.5310|Asia/Qatar;Muscat, Oman|23.5880|58.3829|Asia/Muscat;Riyadh, Saudi Arabia|24.7136|46.6753|Asia/Riyadh;Kuwait City, Kuwait|29.3759|47.9774|Asia/Kuwait;Singapore|1.3521|103.8198|Asia/Singapore;Kuala Lumpur, Malaysia|3.1390|101.6869|Asia/Kuala_Lumpur;Hong Kong|22.3193|114.1694|Asia/Hong_Kong;Tokyo, Japan|35.6762|139.6503|Asia/Tokyo;Sydney, Australia|-33.8688|151.2093|Australia/Sydney;Melbourne, Australia|-37.8136|144.9631|Australia/Melbourne;London, UK|51.5074|-0.1278|Europe/London;Paris, France|48.8566|2.3522|Europe/Paris;Berlin, Germany|52.5200|13.4050|Europe/Berlin;New York, USA|40.7128|-74.0060|America/New_York;Toronto, Canada|43.6532|-79.3832|America/Toronto;Chicago, USA|41.8781|-87.6298|America/Chicago;Houston, USA|29.7604|-95.3698|America/Chicago;San Francisco, USA|37.7749|-122.4194|America/Los_Angeles;Los Angeles, USA|34.0522|-118.2437|America/Los_Angeles;Vancouver, Canada|49.2827|-123.1207|America/Vancouver;Nairobi, Kenya|-1.2921|36.8219|Africa/Nairobi;Johannesburg, South Africa|-26.2041|28.0473|Africa/Johannesburg;Port Louis, Mauritius|-20.1609|57.5012|Indian/Mauritius"
    .split(";").map(function (s) { var p = s.split("|"); return { name: p[0], lat: +p[1], lon: +p[2], tz: p[3] }; });

  var D2R = Math.PI / 180, YEAR_MS = 365.25 * 86400000;
  function norm(x) { return ((x % 360) + 360) % 360; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dms(x) { var d = Math.floor(x), m = Math.floor((x - d) * 60); return d + "° " + (m < 10 ? "0" : "") + m + "′"; }

  // ---- time zones -------------------------------------------------------
  function tzOffsetMs(tz, utcMs) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
    var o = {}; f.formatToParts(new Date(utcMs)).forEach(function (p) { o[p.type] = +p.value; });
    return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - Math.floor(utcMs / 1000) * 1000;
  }
  function localToUtc(y, mo, d, h, mi, tz, fixedOffsetHours) {
    var guess = Date.UTC(y, mo - 1, d, h, mi, 0);
    if (!tz) return guess - fixedOffsetHours * 3600000;
    var utc = guess - tzOffsetMs(tz, guess);
    return guess - tzOffsetMs(tz, utc);
  }

  // ---- astronomy (shared with the Transits tab through ephem.js) ---------
  function positions(utcMs) {
    var d = new Date(utcMs), ps = E.positions(d), t = A.MakeTime(d), out = {};
    E.PLANETS.forEach(function (b) { out[b] = { lon: ps[b].lon, retro: ps[b].retro }; });
    return { t: t, T: t.tt / 36525, ay: E.ayanamsa(d), p: out };
  }
  function sidLon(body, ms) { return E.siderealLon(body, new Date(ms)); }
  function ascendant(pos, lat, lon) {
    var th = norm(A.SiderealTime(pos.t) * 15 + lon) * D2R, eps = (23.4392911 - 0.0130042 * pos.T) * D2R;
    var asc = Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(lat * D2R) * Math.sin(eps))) / D2R;
    return norm(asc - pos.ay);
  }
  function signOf(lon) { return Math.floor(lon / 30) % 12; }
  function nakOf(lon) { var span = 360 / 27, i = Math.floor(lon / span) % 27; return { i: i, pada: Math.floor((lon - i * span) / (span / 4)) + 1, frac: (lon - i * span) / span }; }
  function isNode(k) { return k === "Rahu" || k === "Ketu"; }

  function computeChart(utcMs, lat, lon) {
    var pos = positions(utcMs), asc = ascendant(pos, lat, lon), lagna = signOf(asc);
    var rows = GRAHA.map(function (g) {
      var q = pos.p[g[0]], s = signOf(q.lon), n = nakOf(q.lon);
      return { key: g[0], name: g[1], abbr: g[2], lon: q.lon, sign: s, deg: q.lon - s * 30, nak: n, retro: q.retro, house: ((s - lagna + 12) % 12) + 1 };
    });
    var moon = pos.p.Moon.lon, mn = nakOf(moon), start = mn.i % 9, dashas = [], when = utcMs;
    for (var k = 0; k < 9; k++) {
      var idx = (start + k) % 9, len = DASHA_YEARS[idx] * (k === 0 ? 1 - mn.frac : 1) * YEAR_MS;
      dashas.push({ lord: DASHA_LORD[idx], from: when, to: when + len }); when += len;
    }
    return { birth: utcMs, asc: asc, lagna: lagna, rows: rows, dashas: dashas, ay: pos.ay, moonSign: signOf(moon), moonNak: mn, sunSign: signOf(pos.p.Sun.lon) };
  }

  // ---- chart drawing (shared Chart.draw from chart.js) -------------------
  function chartItems(rows) {
    var items = []; for (var i = 0; i < 12; i++) items.push([]);
    rows.forEach(function (r) {
      var retro = r.retro && !isNode(r.key);
      items[r.sign].push({ text: r.abbr + (retro ? " R" : ""), cls: retro ? "retro" : (r.key === "Jupiter" || r.key === "Saturn") ? "slow" : isNode(r.key) ? "node" : "",
        title: r.key + " in " + RASHI_EN[r.sign] + (retro ? ", retrograde" : "") });
    });
    return items;
  }

  // ---- birth chart view -------------------------------------------------
  var state = { chart: null, style: G ? G.style() : "north", rashi: null, born: "" };
  function fmtDate(ms) { return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function renderChart() {
    var c = state.chart; if (!c) return;
    Chart.draw($("k-chart"), state.style, c.lagna, chartItems(c.rows), "Birth chart\n" + RASHI[c.lagna] + " rising");
    var facts = [
      ["Lagna (ascendant)", RASHI[c.lagna], RASHI_EN[c.lagna] + " " + dms(c.asc - c.lagna * 30) + ", lord " + RASHI_LORD[c.lagna]],
      ["Rashi (Moon sign)", RASHI[c.moonSign], RASHI_EN[c.moonSign] + ", lord " + RASHI_LORD[c.moonSign]],
      ["Janma nakshatra", NAK[c.moonNak.i], "Pada " + c.moonNak.pada + ", lord " + DASHA_LORD[c.moonNak.i % 9]],
      ["Sun sign (sidereal)", RASHI[c.sunSign], RASHI_EN[c.sunSign]],
      ["Ayanamsa (Lahiri)", dms(c.ay), "subtracted from tropical positions"]
    ];
    $("facts").innerHTML = facts.map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "<small>" + f[2] + "</small></dd></div>"; }).join("");
    $("house-table").innerHTML = "<thead><tr><th>House</th><th>Sign</th><th>Planets in it</th><th>What it is about</th></tr></thead><tbody>" + ORD.map(function (o, i) {
      var inIt = c.rows.filter(function (r) { return r.house === i + 1; }).map(function (r) { return r.key + " (" + r.abbr + ")"; }), s = (c.lagna + i) % 12;
      return "<tr><td><b>House " + (i + 1) + "</b></td><td>" + (s + 1) + ". " + RASHI_EN[s] + "</td><td>" + (inIt.join(", ") || "<span class='muted'>empty</span>") + "</td><td class='wrap'>" + Readings.HOUSES[i + 1].short + "</td></tr>";
    }).join("") + "</tbody>";
    $("graha-table").innerHTML = "<thead><tr><th>Graha</th><th>Rashi</th><th class='num'>Degree</th><th>Nakshatra</th><th class='num'>Pada</th><th class='num'>House</th></tr></thead><tbody>" +
      "<tr><td>Lagna</td><td>" + RASHI[c.lagna] + "</td><td class='num'>" + dms(c.asc - c.lagna * 30) + "</td><td>" + NAK[nakOf(c.asc).i] + "</td><td class='num'>" + nakOf(c.asc).pada + "</td><td class='num'>1</td></tr>" +
      c.rows.map(function (r) {
        return "<tr><td>" + r.name + (r.name === r.key ? "" : " <span class='muted'>" + r.key + "</span>") + (r.retro && !isNode(r.key) ? "<span class='retro' title='Retrograde'>R</span>" : "") +
          "</td><td>" + RASHI[r.sign] + "</td><td class='num'>" + dms(r.deg) + "</td><td>" + NAK[r.nak.i] + "</td><td class='num'>" + r.nak.pada + "</td><td class='num'>" + r.house + "</td></tr>";
      }).join("") + "</tbody>";
    var now = Date.now();
    $("dasha-table").innerHTML = "<thead><tr><th>Mahadasha</th><th>From</th><th>To</th><th class='num'>Years</th></tr></thead><tbody>" +
      c.dashas.map(function (d) {
        return "<tr" + (now >= d.from && now < d.to ? " class='now'" : "") + "><td>" + d.lord + "</td><td>" + fmtDate(d.from) + "</td><td>" + fmtDate(d.to) + "</td><td class='num'>" + ((d.to - d.from) / YEAR_MS).toFixed(1) + "</td></tr>";
      }).join("") + "</tbody>";
  }
  function legacyCity(text) { var q = text.trim().toLowerCase(); return CITIES.filter(function (c) { return c.name.toLowerCase() === q; })[0] || null; }
  function findCity(text) { return Places.resolve(text) || legacyCity(text); }
  function readForm() {
    var d = $("f-date").value, tm = $("f-time").value;
    if (!d || !tm) return { error: "Enter the date and time of birth." };
    var dp = d.split("-").map(Number), tp = tm.split(":").map(Number), lat, lon, tz = null, off = 0;
    if ($("f-manual").checked) {
      lat = parseFloat($("f-lat").value); lon = parseFloat($("f-lon").value); off = parseFloat($("f-off").value);
      if (isNaN(lat) || isNaN(lon) || isNaN(off)) return { error: "Enter latitude, longitude and UTC offset as numbers." };
      if (Math.abs(lat) > 66) return { error: "Latitude must be between -66 and 66 for the ascendant to be reliable." };
    } else {
      var c = findCity($("f-place").value);
      if (!c) return { error: "Choose your place of birth from the suggestions, or tick the box to enter coordinates." };
      if (Math.abs(c.lat) > 66) return { error: "That place is too far north or south for the ascendant to be reliable." };
      $("f-place").value = c.label || c.name; Places.pick({ label: c.label || c.name, lat: c.lat, lon: c.lon, tz: c.tz });
      state.place = { label: c.label || c.name, lat: c.lat, lon: c.lon, tz: c.tz }; lat = c.lat; lon = c.lon; tz = c.tz;
    }
    return { utc: localToUtc(dp[0], dp[1], dp[2], tp[0], tp[1], tz, off), lat: lat, lon: lon };
  }
  function draw() {
    var r = readForm();
    if (r.error) { $("f-err").textContent = r.error; return false; }
    $("f-err").textContent = "";
    state.chart = computeChart(r.utc, r.lat, r.lon); state.rashi = state.chart.moonSign;
    state.chart.points = Points.compute(r.utc, r.lon, state.chart.asc, state.chart.ay);
    $("k-result").hidden = false; $("k-empty").hidden = true;
    var nm = $("f-name").value.trim();
    $("chart-h").textContent = nm ? "Birth chart for " + nm : "Birth chart";
    // Shown as entered: the local birth date, not the UTC one.
    var bd = $("f-date").value.split("-").map(Number);
    state.born = (nm ? nm + ", " : "") + "born " + fmtDate(new Date(bd[0], bd[1] - 1, bd[2]).getTime()) + ", " + $("f-time").value + ($("f-manual").checked ? "" : ", " + $("f-place").value);
    renderChart(); renderPoints(); renderPredictions(); renderTransits(); pushToGochara();
    return true;
  }
  // Form field ids. (The artifact reused the name FIELDS for career fields, which broke saving; kept separate here.)
  var FORM_FIELDS = ["f-name","f-date","f-time","f-place","f-lat","f-lon","f-off"];
  function save() { try { var o = { manual: $("f-manual").checked, place: $("f-manual").checked ? null : state.place }; FORM_FIELDS.forEach(function (id) { o[id] = $(id).value; }); localStorage.setItem("kundli-birth", JSON.stringify(o)); } catch (e) {} }
  function load() { try { var o = JSON.parse(localStorage.getItem("kundli-birth") || "null"); if (!o || !o["f-date"]) return false; FORM_FIELDS.forEach(function (id) { $(id).value = o[id] || ""; }); $("f-manual").checked = !!o.manual; if (o.place && o.place.tz) Places.pick(o.place); return true; } catch (e) { return false; } }
  function syncManual() { var m = $("f-manual").checked; $("manual-fields").hidden = !m; $("place-field").hidden = m; }

  // ---- the 20-point breakdown (points.js) --------------------------------
  var zodiac = "vedic";
  try { if (localStorage.getItem("zodiac") === "western") zodiac = "western"; } catch (e) {}
  function renderPoints() {
    document.querySelectorAll("#zodiacSeg button").forEach(function (b) { var on = b.dataset.zodiac === zodiac; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
    $("zodiac-note").textContent = zodiac === "vedic"
      ? "These use the Vedic (sidereal) zodiac, the same as the chart above. Western astrology apps often show the next sign along; switch to Western signs to compare."
      : "These use the Western (tropical) zodiac, about 24° ahead of the Vedic one, so signs here can differ from the chart above. Houses are counted from your Western rising sign.";
    if (state.chart) $("points").innerHTML = Points.html(state.chart.points, state.chart.ay, zodiac);
  }
  $("zodiacSeg").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    zodiac = b.dataset.zodiac; try { localStorage.setItem("zodiac", zodiac); } catch (err) {}
    renderPoints();
  });

  // Copy the birth chart into the Transits tab (house of each planet from the lagna).
  function pushToGochara() {
    if (!G) return;
    var house = {}; state.chart.rows.forEach(function (r) { house[r.key] = r.house; });
    G.setChart(state.chart.lagna, house, state.born);
  }

  // ---- predictions from the birth chart ---------------------------------
  var LAGNA_TEXT = [
    "You meet life head-on: quick to act, competitive and happiest when leading. Patience and finishing what you start are the lessons.",
    "Steady, patient and fond of comfort, you build slowly and keep what you build. Stubbornness and resistance to change are the lessons.",
    "Curious, talkative and quick to learn, you thrive on variety and ideas. Scattered attention and restlessness are the lessons.",
    "Caring, protective and strongly tied to home and family, you lead with feeling. Moodiness and holding on to the past are the lessons.",
    "Warm, proud and generous, you carry natural authority and like to be seen. Ego and the need for praise are the lessons.",
    "Careful, analytical and helpful, you notice what others miss and improve whatever you touch. Worry and self-criticism are the lessons.",
    "Charming, fair-minded and drawn to partnership, you look for balance and beauty. Indecision and pleasing others at your own cost are the lessons.",
    "Intense, private and determined, you see beneath the surface and do nothing by halves. Suspicion and holding grudges are the lessons.",
    "Optimistic, frank and drawn to learning, travel and principle, you aim high. Overpromising and bluntness are the lessons.",
    "Disciplined, practical and ambitious, you are built for the long climb and get better with age. Pessimism and overwork are the lessons.",
    "Independent, thoughtful and friendly to all, you care about ideas and the larger group. Detachment and fixed opinions are the lessons.",
    "Gentle, imaginative and compassionate, you sense what others feel and are drawn to the spiritual. Escapism and unclear boundaries are the lessons."
  ];
  var LAGNA_SHORT = ["quick to act and happiest when leading","steady and patient, building slowly and keeping what you build","curious and quick to learn, thriving on variety","caring and protective, strongly tied to home and family","warm and proud, with natural authority","careful and analytical, improving whatever you touch","charming and fair-minded, drawn to partnership","intense and determined, doing nothing by halves","optimistic and principled, always aiming high","disciplined and ambitious, getting better with age","independent and thoughtful, friendly to all","gentle and imaginative, with deep compassion"];
  var MOON_SIGN_TEXT = [
    "Your mind is quick, restless and courageous; you react fast and recover fast.",
    "The Moon is exalted here: a calm, steady mind that values comfort, loyalty and good food.",
    "A lively, curious mind that needs conversation and variety, and tires of routine.",
    "The Moon is in its own sign: deep feeling, a strong memory and great attachment to mother and home.",
    "A proud, warm-hearted mind that needs respect and gives generously.",
    "A careful, analytical mind that finds calm in order and in being useful, and tends to worry.",
    "An agreeable mind that seeks harmony and company, and dislikes conflict.",
    "The Moon is debilitated here: emotions run deep and intense, with great resilience once trust is built.",
    "A hopeful, principled mind that needs freedom, learning and a sense of purpose.",
    "A serious, self-controlled mind that feels safest when working towards a goal.",
    "A detached, thoughtful mind, more at ease with ideas and friends than with displays of emotion.",
    "A sensitive, dreamy mind with strong intuition and sympathy for others."
  ];
  var NAK_TEXT = ["quick, pioneering, with a healing touch","strong-willed, able to carry responsibility and see things through","sharp and direct, with a cutting intellect and a protective streak","attractive, artistic and fond of comfort and growth","searching, curious and gentle, always exploring","intense and intellectual, growing through upheaval","optimistic and forgiving, good at starting again","nourishing and dutiful, the star considered most auspicious","perceptive and shrewd, intuitive about people's motives","dignified and traditional, proud of lineage and status","sociable, creative and pleasure-loving","reliable and generous, a helpful friend and partner","skilful with the hands, clever and practical","stylish, a builder and designer with an eye for form","independent and adaptable, a natural trader and diplomat","goal-driven and determined, patient until the aim is reached","devoted, good at friendship and at organising people","protective and senior, taking charge in a crisis","investigative, getting to the root and unafraid to uproot","confident and persuasive, hard to defeat","principled and enduring, winning lasting victories","a listener and learner, well-informed and respectful of tradition","rhythmic, resourceful and ambitious","private, a healer and researcher, an independent thinker","an intense idealist, capable of sacrifice","calm, wise, deep and disciplined","kind and protective, a safe guide on journeys"];
  var SIG = { Sun: "confidence, authority and the father", Moon: "the mind, emotions and the mother", Mars: "energy, courage and property", Mercury: "intellect, speech and business", Jupiter: "wisdom, wealth and children", Venus: "love, comfort and the arts", Saturn: "discipline, hard work and delay", Rahu: "ambition, obsession and foreign things", Ketu: "detachment, intuition and letting go" };
  var EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
  var OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  function dignity(key, sign) {
    if (!(key in EXALT)) return "";
    if (EXALT[key] === sign) return " It is exalted in " + RASHI[sign] + ", so it gives its results strongly.";
    if ((EXALT[key] + 6) % 12 === sign) return " It is debilitated in " + RASHI[sign] + ", so its results come with more effort.";
    if (OWN[key].indexOf(sign) >= 0) return " It is in its own sign, so it is comfortable and reliable here.";
    return "";
  }
  function currentDasha(c, now) {
    for (var i = 0; i < c.dashas.length; i++) {
      var d = c.dashas[i];
      if (now >= d.from && now < d.to) {
        var li = DASHA_LORD.indexOf(d.lord), full = DASHA_YEARS[li] * YEAR_MS, t = d.to - full;
        for (var k = 0; k < 9; k++) {
          var si = (li + k) % 9, len = full * DASHA_YEARS[si] / 120;
          if (now < t + len) return { md: d, ad: { lord: DASHA_LORD[si], to: t + len } };
          t += len;
        }
      }
    }
    return null;
  }
  function yogas(c) {
    var by = {}; c.rows.forEach(function (r) { by[r.key] = r; });
    var out = [], kendra = ((by.Jupiter.sign - by.Moon.sign + 12) % 12) % 3 === 0;
    if ([1, 2, 4, 7, 8, 12].indexOf(by.Mars.house) >= 0) out.push("<b>Mangal dosha is present</b> (Mars in the " + ORD[by.Mars.house - 1] + " house from the lagna). It is traditionally checked when matching charts for marriage. It is very common and has many cancellations, so it is not a verdict on its own.");
    else out.push("<b>No Mangal dosha</b> from the lagna: Mars is in the " + ORD[by.Mars.house - 1] + " house.");
    if (kendra) out.push("<b>Gajakesari yoga:</b> Jupiter is in a kendra from the Moon. It is associated with good reputation, sound judgement and support from others.");
    if (by.Sun.sign === by.Mercury.sign) out.push("<b>Budhaditya yoga:</b> the Sun and Mercury are together in " + RASHI[by.Sun.sign] + ". It is associated with intelligence and skill in communication.");
    if (by.Moon.sign === by.Mars.sign) out.push("<b>Chandra-Mangal yoga:</b> the Moon and Mars are together. It is associated with drive and the ability to earn.");
    var side = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].map(function (k) { return norm(by[k].lon - by.Rahu.lon) < 180; });
    if (side.every(function (x) { return x; }) || side.every(function (x) { return !x; })) out.push("<b>Kaal Sarp yoga:</b> all seven planets sit on one side of the Rahu-Ketu axis. It is said to bring an intense life with sudden rises and setbacks.");
    var strong = c.rows.filter(function (r) { return EXALT[r.key] === r.sign; }).map(function (r) { return r.name; });
    if (strong.length) out.push("<b>Exalted:</b> " + strong.join(", ") + ". An exalted graha is one of the chart's main strengths.");
    return out;
  }
  // ---- marriage, career and turning points -------------------------------
  var PARTNER = [
    "energetic, direct and independent, someone who likes to take the lead and is quick-tempered but honest",
    "calm, loyal and fond of comfort, practical with money and steady in affection",
    "talkative, youthful and clever, someone who needs variety and good conversation",
    "caring, emotional and family-minded, protective and attached to home",
    "proud, warm and generous, someone who expects respect and may hold a position of authority",
    "practical, modest and detail-minded, helpful and health-conscious, at times critical",
    "charming, sociable and fair-minded, someone who values looks, harmony and togetherness",
    "intense, private and strong-willed, deeply loyal and at times possessive",
    "optimistic, principled and frank, fond of travel, learning or faith",
    "serious, hard-working and ambitious, mature in outlook and possibly older or more reserved",
    "independent, thoughtful and unconventional, a friend first and a partner second",
    "gentle, sensitive and spiritual, kind and accommodating"
  ];
  var IN7 = {
    Sun: "The Sun here points to a proud or prominent partner; ego clashes need care.",
    Moon: "The Moon here points to an emotional, caring and changeable partner.",
    Mars: "Mars here points to a spirited partner and heated arguments; it is also what causes Mangal dosha.",
    Mercury: "Mercury here points to a youthful, communicative partner.",
    Jupiter: "Jupiter here points to a wise, well-regarded partner and protects the marriage.",
    Venus: "Venus here points to an attractive, affectionate partner and strong attraction.",
    Saturn: "Saturn here points to an older, serious or dutiful partner; marriage tends to come later but lasts.",
    Rahu: "Rahu here points to an unconventional partner, possibly from a different background or community.",
    Ketu: "Ketu here points to a spiritual or detached partner; closeness has to be worked at."
  };
  var IN7_SHORT = { Sun: "proud or prominent", Moon: "emotional and caring", Mars: "spirited and fiery", Mercury: "youthful and talkative", Jupiter: "wise and well-regarded", Venus: "attractive and affectionate", Saturn: "older or more serious", Rahu: "from a different background", Ketu: "spiritual or reserved" };
  var CAREER_FIELDS = {
    Sun: "government, administration, leadership and medicine", Moon: "care, hospitality, food and work with the public",
    Mars: "engineering, defence or police, surgery, sport and real estate", Mercury: "commerce, accounts, writing, teaching and information technology",
    Jupiter: "teaching, law, finance and advisory work", Venus: "the arts, design, fashion, entertainment and hospitality",
    Saturn: "industry, construction, public service and large, long-established organisations", Rahu: "technology, foreign companies, media and unconventional fields",
    Ketu: "research, healing, spirituality and mathematics or coding"
  };
  function aspects(key, fromSign, toSign) {
    var d = ((toSign - fromSign + 12) % 12) + 1;
    if (d === 7) return true;
    if (key === "Mars") return d === 4 || d === 8;
    if (key === "Jupiter") return d === 5 || d === 9;
    if (key === "Saturn") return d === 3 || d === 10;
    return false;
  }
  function bodySign(body, ms) { return signOf(sidLon(body, ms)); }
  function houseFrom(sign, rashi) { return ((sign - rashi + 12) % 12) + 1; }
  function monthYear(ms) { return new Date(ms).toLocaleDateString("en-GB", { month: "short", year: "numeric" }); }
  function ageAt(c, ms) { return Math.floor((ms - c.birth) / YEAR_MS); }
  function allAntardashas(c) {
    var out = [];
    c.dashas.forEach(function (d) {
      var li = DASHA_LORD.indexOf(d.lord), full = DASHA_YEARS[li] * YEAR_MS, t = d.to - full;
      for (var k = 0; k < 9; k++) {
        var si = (li + k) % 9, len = full * DASHA_YEARS[si] / 120;
        if (t + len > d.from) out.push({ md: d.lord, ad: DASHA_LORD[si], from: Math.max(t, d.from), to: t + len });
        t += len;
      }
    });
    return out;
  }
  // Marriage timing: tendency from the 7th house, plus dasha sub-periods of marriage significators (ages 21-40),
  // scored higher when the mahadasha lord is also a significator and when Jupiter transits the 1st/3rd/7th/11th.
  function marriageInfo(c, by) {
    var s7 = (c.lagna + 6) % 12, lord7 = RASHI_LORD[s7], in7 = c.rows.filter(function (r) { return r.house === 7; });
    var sig = {}; sig[lord7] = 1; sig.Venus = 1; in7.forEach(function (r) { sig[r.key] = 1; });
    var saturn = by.Saturn.house === 7 || aspects("Saturn", by.Saturn.sign, s7), lordHidden = [6, 8, 12].indexOf(by[lord7].house) >= 0;
    var early = !saturn && !lordHidden && (in7.some(function (r) { return r.key === "Venus" || r.key === "Jupiter"; }) || [1, 4, 7, 10].indexOf(by[lord7].house) >= 0);
    var tendency = saturn ? "Saturn influences your 7th house, the classic sign of a later marriage, often after 28." + (lordHidden ? " The 7th lord in the " + ORD[by[lord7].house - 1] + " house adds to the delay." : "")
      : lordHidden ? "The 7th lord sits in the " + ORD[by[lord7].house - 1] + " house, which tends to delay marriage or bring it after some obstacles, often after 27."
      : early ? "The 7th house is well supported and free of Saturn, which leans towards marriage on the earlier side, often between 22 and 27."
      : "Nothing in the chart strongly hurries or delays marriage, so the usual range of about 24 to 30 applies.";
    var lean = saturn ? "later rather than early, usually after 28" : lordHidden ? "somewhat delayed, usually after 27" : early ? "on the earlier side, usually between 22 and 27" : "in the usual range of about 24 to 30";
    var lo = c.birth + 21 * YEAR_MS, hi = c.birth + 40 * YEAR_MS;
    var wins = allAntardashas(c).filter(function (p) { return p.to > lo && p.from < hi && sig[p.ad]; }).map(function (p) {
      var from = Math.max(p.from, lo), to = Math.min(p.to, hi), jup = false;
      for (var ms = from; ms <= to; ms += 30 * 86400000) { if ([1, 3, 7, 11].indexOf(houseFrom(bodySign("Jupiter", ms), c.lagna)) >= 0) { jup = true; break; } }
      return { from: from, to: to, md: p.md, ad: p.ad, jup: jup, score: (sig[p.md] ? 1 : 0) + (jup ? 2 : 0) };
    });
    wins.sort(function (a, b) { return b.score - a.score || a.from - b.from; });
    var top = wins[0] || null, best = top ? top.score : 0;
    wins = wins.slice(0, 5).sort(function (a, b) { return a.from - b.from; });
    return { s7: s7, lord7: lord7, in7: in7, tendency: tendency, lean: lean, wins: wins, best: best, top: top };
  }
  function marriageHtml(c, by) {
    var m = marriageInfo(c, by);
    var h = "<h3>Marriage and partner</h3><p>Your 7th house is " + RASHI[m.s7] + ", so the partner is traditionally described as " + PARTNER[m.s7] + ". Its lord, " + m.lord7 + ", sits in your " + ORD[by[m.lord7].house - 1] + " house, tying marriage to " + HOUSE_THEME[by[m.lord7].house - 1] + "." +
      m.in7.map(function (r) { return " " + IN7[r.key]; }).join("") + "</p><p><b>Timing.</b> " + m.tendency + " The periods below are the sub-periods of the planets that signify marriage in your chart, between ages 21 and 40:</p>";
    h += m.wins.length ? "<ul>" + m.wins.map(function (w) {
      var a1 = ageAt(c, w.from), a2 = ageAt(c, w.to);
      return "<li><b>Age " + a1 + (a2 > a1 ? " to " + a2 : "") + "</b> (" + monthYear(w.from) + " to " + monthYear(w.to) + "): " + w.md + "-" + w.ad + " period" +
        (w.jup ? ", with Jupiter's transit supporting your 7th house" : "") + (w.score === m.best && m.best >= 2 ? " <span class='tone good'>Strongest</span>" : "") + "</li>";
    }).join("") + "</ul>" : "<p>No sub-period of a marriage planet falls between ages 21 and 40 in this chart.</p>";
    return h;
  }
  function careerHtml(c, by) {
    var s10 = (c.lagna + 9) % 12, lord = RASHI_LORD[s10], in10 = c.rows.filter(function (r) { return r.house === 10; });
    return "<h3>Career</h3><p>Your 10th house is " + RASHI[s10] + ", ruled by " + lord + ", which points towards " + CAREER_FIELDS[lord] + ". " + lord + " sits in your " + ORD[by[lord].house - 1] + " house, so career grows through " + HOUSE_THEME[by[lord].house - 1] + "." +
      in10.map(function (r) { return " " + r.name + " in the 10th adds " + CAREER_FIELDS[r.key] + "."; }).join("") + "</p>";
  }
  function spans(c, body, test) {
    var out = [], cur = null, STEP = 30.4375 * 86400000, end = c.birth + 84 * YEAR_MS;
    for (var ms = c.birth; ms <= end; ms += STEP) {
      if (test(bodySign(body, ms))) { if (cur && ms - cur.to < 400 * 86400000) cur.to = ms; else { cur = { from: ms, to: ms }; out.push(cur); } }
    }
    return out;
  }
  // Turning points over an 84-year life: mahadasha changes, Sade Sati, Saturn and Jupiter returns.
  function timelineEvents(c, by) {
    if (c.timeline) return c.timeline;
    var ev = [], end = c.birth + 84 * YEAR_MS;
    c.dashas.forEach(function (d, i) {
      if (i > 0 && d.from < end) ev.push({ kind: "dasha", lord: d.lord, from: d.from, to: d.from, t: d.lord + " mahadasha begins", d: "For " + DASHA_YEARS[DASHA_LORD.indexOf(d.lord)] + " years life turns towards " + HOUSE_THEME[by[d.lord].house - 1] + ", under the planet of " + SIG[d.lord] + "." });
    });
    spans(c, "Saturn", function (s) { var h = houseFrom(s, c.moonSign); return h === 12 || h === 1 || h === 2; }).forEach(function (s) {
      ev.push({ kind: "sadesati", from: s.from, to: s.to, t: "Sade Sati", d: "Saturn passes over your Moon for about seven and a half years: pressure and responsibility that leave lasting maturity." });
    });
    spans(c, "Saturn", function (s) { return s === by.Saturn.sign; }).forEach(function (s) {
      if (s.from - c.birth > 20 * YEAR_MS) ev.push({ kind: "saturn", from: s.from, to: s.to, t: "Saturn return", d: "Saturn comes back to its birth position: a reckoning with career, duty and long-term commitments." });
    });
    spans(c, "Jupiter", function (s) { return s === by.Jupiter.sign; }).forEach(function (s) {
      if (s.from - c.birth > 20 * YEAR_MS) ev.push({ kind: "jupiter", from: s.from, to: s.to, t: "Jupiter return", d: "Jupiter comes back to its birth position: a year of growth, opportunity and new direction." });
    });
    ev.sort(function (a, b) { return a.from - b.from; });
    c.timeline = ev;
    return ev;
  }
  function timelineHtml(c, by) {
    var ev = timelineEvents(c, by), now = Date.now(), marked = false;
    return "<h3>Major turning points</h3><div class='scroll'><table><thead><tr><th class='num'>Age</th><th>Years</th><th>Turning point</th><th>What it means</th></tr></thead><tbody>" + ev.map(function (e) {
      var a1 = ageAt(c, e.from), a2 = ageAt(c, e.to), y1 = new Date(e.from).getFullYear(), y2 = new Date(e.to).getFullYear();
      var cls = e.to < now ? "past" : !marked ? "next" : ""; if (cls === "next") marked = true;
      return "<tr class='" + cls + "'><td class='num'>" + a1 + (a2 > a1 ? "–" + a2 : "") + "</td><td>" + y1 + (y2 > y1 ? "–" + y2 : "") + "</td><td>" + e.t + "</td><td style='white-space:normal;min-width:220px'>" + e.d + "</td></tr>";
    }).join("") + "</tbody></table></div>";
  }
  function saturnNow(c) {
    var sat = signOf(sidLon("Saturn", Date.now())), sh = houseFrom(sat, c.moonSign);
    return { sign: sat, house: sh };
  }

  // ---- the one-paragraph reading ----------------------------------------
  // Current life (dasha + Saturn), partner, marriage age, career and the life-changing ages, in plain sentences.
  function lifeParagraph(c, by) {
    var now = Date.now(), age = ageAt(c, now), nm = $("f-name").value.trim(), out = [];
    var cd = currentDasha(c, now);
    out.push((nm ? esc(nm) + ", you have " : "You have ") + "<b>" + RASHI[c.lagna] + " (" + RASHI_EN[c.lagna] + ") rising</b>, so " +
      "you are " + LAGNA_SHORT[c.lagna] + ", with the Moon in " + RASHI[c.moonSign] + " in " + NAK[c.moonNak.i] + " nakshatra.");
    if (cd && age >= 0) {
      var m = by[cd.md.lord], a = by[cd.ad.lord];
      var s = "Right now, at age " + age + ", " + "you are in the <b>" + cd.md.lord + " mahadasha</b> (until " + new Date(cd.md.to).getFullYear() + ")" +
        (cd.ad.lord !== cd.md.lord ? " and its <b>" + cd.ad.lord + " sub-period</b> (until " + monthYear(cd.ad.to) + ")" : ", in its own sub-period until " + monthYear(cd.ad.to)) +
        ", so this phase of life centres on <b>" + HOUSE_THEME[m.house - 1] + "</b>" +
        (cd.ad.lord !== cd.md.lord && a.house !== m.house ? ", with " + HOUSE_THEME[a.house - 1] + " also coming to the front" : "") + ".";
      out.push(s);
    }
    var sn = saturnNow(c), sh = sn.house;
    out.push(sh === 12 || sh === 1 || sh === 2
      ? "Saturn is running your <b>Sade Sati</b> (" + (sh === 12 ? "first" : sh === 1 ? "peak" : "last") + " phase), so responsibilities feel heavier than usual and patience pays."
      : sh === 4 || sh === 8 ? "Saturn is in a <b>dhaiya</b> (" + ORD[sh - 1] + " from the Moon), a shorter testing spell that asks for caution."
      : "You are <b>not in Sade Sati</b>, so Saturn is not weighing on the mind right now.");
    var mi = marriageInfo(c, by);
    out.push("Your <b>partner</b> is described as <b>" + PARTNER[mi.s7].split(",").slice(0, 2).join(",") + "</b>" +
      (mi.in7.length ? ", and likely " + mi.in7.map(function (r) { return IN7_SHORT[r.key]; }).join(" and ") : "") + ".");
    if (mi.top) {
      var a1 = ageAt(c, mi.top.from), a2 = ageAt(c, mi.top.to), past = mi.top.to < now;
      out.push("<b>Marriage</b> comes " + mi.lean + "; the strongest window " + (past ? "was" : "is") + " <b>age " + a1 + (a2 > a1 ? " to " + a2 : "") + "</b> (" + monthYear(mi.top.from) + " to " + monthYear(mi.top.to) + ", " + mi.top.md + "-" + mi.top.ad + " period).");
    } else {
      out.push("<b>Marriage</b> comes " + mi.lean + ".");
    }
    var lord10 = RASHI_LORD[(c.lagna + 9) % 12];
    out.push("<b>Work</b> suits " + CAREER_FIELDS[lord10] + ".");
    var turns = timelineEvents(c, by).filter(function (e) { var ag = ageAt(c, e.from); return (e.kind === "dasha" || e.kind === "saturn") && ag >= 18 && ag <= 80; });
    if (turns.length) {
      // Ages of mahadasha changes and Saturn returns; ages within two years of the previous one are merged.
      var ages = [];
      turns.forEach(function (e) { var ag = ageAt(c, e.from); if (!ages.length || ag - ages[ages.length - 1] > 2) ages.push(ag); });
      var next = turns.filter(function (e) { return e.from > now; })[0];
      var t = "The <b>major life-changing ages</b> are " + ages.slice(0, -1).join(", ") + (ages.length > 1 ? " and " : "") + ages[ages.length - 1];
      if (next) t += "; the next is <b>age " + ageAt(c, next.from) + " (" + new Date(next.from).getFullYear() + ")</b>, when " +
        (next.kind === "saturn" ? "Saturn returns to its birth position and career and commitments get reset" : "the " + next.lord + " mahadasha begins and life turns towards " + HOUSE_THEME[by[next.lord].house - 1]);
      out.push(t + ".");
    }
    return out.join(" ");
  }

  function renderPredictions() {
    var c = state.chart; if (!c) return;
    var by = {}; c.rows.forEach(function (r) { by[r.key] = r; });
    var now = Date.now(), h = "";
    $("life").innerHTML = lifeParagraph(c, by);
    h += "<h3>Lagna: " + RASHI[c.lagna] + " rising</h3><p>" + LAGNA_TEXT[c.lagna] + " The lagna lord, " + RASHI_LORD[c.lagna] + ", sits in your " + ORD[by[RASHI_LORD[c.lagna]].house - 1] + " house, which pulls your life's attention towards " + HOUSE_THEME[by[RASHI_LORD[c.lagna]].house - 1] + ".</p>";
    h += "<h3>Mind and emotions: Moon in " + RASHI[c.moonSign] + "</h3><p>" + MOON_SIGN_TEXT[c.moonSign] + " Your birth star is " + NAK[c.moonNak.i] + ": " + NAK_TEXT[c.moonNak.i] + ".</p>";
    var cd = currentDasha(c, now);
    if (cd) {
      var m = by[cd.md.lord], a = by[cd.ad.lord];
      h += "<h3>The period you are in now</h3><p>You are in <b>" + cd.md.lord + " mahadasha</b> until " + fmtDate(cd.md.to) + ", and within it <b>" + cd.ad.lord + " antardasha</b> until " + fmtDate(cd.ad.to) + ". " +
        cd.md.lord + " rules " + SIG[cd.md.lord] + " and sits in your " + ORD[m.house - 1] + " house, so these years centre on " + HOUSE_THEME[m.house - 1] + "." + dignity(cd.md.lord, m.sign) +
        (cd.ad.lord !== cd.md.lord ? " The sub-period adds " + SIG[cd.ad.lord] + ", played out through " + HOUSE_THEME[a.house - 1] + "." : "") + "</p>";
    }
    var sn = saturnNow(c), sat = sn.sign, sh = sn.house;
    var ss = sh === 12 ? "You are in <b>Sade Sati</b>, first phase: Saturn is in the sign before your Moon. Expenses, travel and broken sleep are typical; simplify where you can."
      : sh === 1 ? "You are in <b>Sade Sati</b>, peak phase: Saturn is crossing your Moon sign. Responsibility is heavy and progress slow; health and patience come first."
      : sh === 2 ? "You are in <b>Sade Sati</b>, last phase: Saturn is in the sign after your Moon. Money and family need care, and the pressure eases gradually."
      : (sh === 4 || sh === 8) ? "You are <b>not in Sade Sati</b>, but Saturn is in your " + ORD[sh - 1] + " house from the Moon, a shorter testing spell called a dhaiya."
      : "You are <b>not in Sade Sati</b>. Saturn is now in " + RASHI[sat] + ", your " + ORD[sh - 1] + " house from the Moon.";
    h += "<h3>Saturn right now</h3><p>" + ss + "</p>";
    h += marriageHtml(c, by) + careerHtml(c, by) + timelineHtml(c, by);
    h += "<h3>Yogas and doshas</h3><ul>" + yogas(c).map(function (y) { return "<li>" + y + "</li>"; }).join("") + "</ul>";
    h += "<h3>Planet by planet</h3><ul>" + c.rows.map(function (r) {
      return "<li><b>" + r.name + (r.name === r.key ? "" : " (" + r.key + ")") + " in the " + ORD[r.house - 1] + " house, " + RASHI[r.sign] + ".</b> It brings " + SIG[r.key] + " into matters of " + HOUSE_THEME[r.house - 1] + "." + dignity(r.key, r.sign) + (r.retro && !isNode(r.key) ? " It is retrograde, which turns its energy inward and can delay its results." : "") + "</li>";
    }).join("") + "</ul>";
    $("predictions").innerHTML = h;
  }

  // ---- Rashifal view ----------------------------------------------------
  var SUN_TEXT = [
    "The Sun crosses your Moon sign: energy is low and tempers are short. Guard your health and avoid quarrels with people in authority.",
    "The Sun is in your 2nd house: watch spending and speech, and take care of your eyes and diet.",
    "The Sun is in your 3rd house, a strong position: confidence, recognition and success over rivals.",
    "The Sun is in your 4th house: home life and peace of mind feel strained. Avoid property disputes.",
    "The Sun is in your 5th house: the mind is unsettled and plans or children's matters cause concern. Keep decisions simple.",
    "The Sun is in your 6th house, a strong position: obstacles clear, health improves and work is rewarded.",
    "The Sun is in your 7th house: travel is tiring and there is friction with partners. Give relationships patience.",
    "The Sun is in your 8th house: look after your health and avoid risk. This is not the time for confrontations.",
    "The Sun is in your 9th house: plans stall and elders may disagree. Keep faith and stay humble.",
    "The Sun is in your 10th house, a strong position for career: success, status and support from seniors.",
    "The Sun is in your 11th house, a strong position for gains: income, honours and wishes fulfilled.",
    "The Sun is in your 12th house: expenses and fatigue rise. Rest more and travel carefully."
  ];
  var JUP_TEXT = [
    "Jupiter is over your Moon: a time of change of place or role, with extra expenses. Growth comes through effort.",
    "Jupiter is in your 2nd house: good for money, family happiness and persuasive speech.",
    "Jupiter is in your 3rd house: progress is slower and needs more effort. A change of position is possible.",
    "Jupiter is in your 4th house: domestic worries and less peace of mind. Be careful with property matters.",
    "Jupiter is in your 5th house: excellent for children, education, good advice and new beginnings.",
    "Jupiter is in your 6th house: watch your health and avoid disputes and debt. A steady routine is the remedy.",
    "Jupiter is in your 7th house: excellent for marriage, partnerships, travel and reputation.",
    "Jupiter is in your 8th house: a testing time. Guard health and savings, and avoid risky ventures.",
    "Jupiter is in your 9th house: excellent for luck, higher learning, pilgrimage and blessings from elders.",
    "Jupiter is in your 10th house: work brings pressure and a possible change of role. Protect your reputation.",
    "Jupiter is in your 11th house: the best position for gains, with income, promotion and wishes fulfilled.",
    "Jupiter is in your 12th house: expenses and travel increase. Good for charity and spiritual practice."
  ];
  var SAT_TEXT = [
    "Saturn is over your Moon, the peak of Sade Sati: heavy responsibility and slow progress. Health and patience are the priorities.",
    "Saturn is in your 2nd house, the last phase of Sade Sati: money and family matters need care, and the pressure eases gradually.",
    "Saturn is in your 3rd house, a strong position: courage, steady success and victory over competition.",
    "Saturn is in your 4th house, a dhaiya: strain at home and at work. Avoid hasty moves in property or job.",
    "Saturn is in your 5th house: plans and children's matters move slowly. Avoid speculation.",
    "Saturn is in your 6th house, a strong position: opponents and illness are overcome and work pays off.",
    "Saturn is in your 7th house: delays and distance in partnerships, and tiring travel. Stay patient with your spouse and partners.",
    "Saturn is in your 8th house, Ashtama Shani: the most demanding transit after Sade Sati. Guard health and finances and avoid risk.",
    "Saturn is in your 9th house: luck feels blocked and effort is tested. Stay steady in your duties and with elders.",
    "Saturn is in your 10th house: a heavy workload and changes in career. Results come only through discipline.",
    "Saturn is in your 11th house, the best Saturn transit: lasting gains, promotion and reward for long effort.",
    "Saturn is in your 12th house, the first phase of Sade Sati: expenses, travel and loss of sleep. Simplify your life."
  ];
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var LABEL = { Sun: "Surya (Sun)", Moon: "Chandra (Moon)", Mars: "Mangal (Mars)", Mercury: "Budha (Mercury)", Jupiter: "Guru (Jupiter)", Venus: "Shukra (Venus)", Saturn: "Shani (Saturn)", Rahu: "Rahu", Ketu: "Ketu" };
  var TR = { mode: "day", date: "", month: 0, year: 2000 };
  function toneFor(body, house) { return GOOD[body].indexOf(house) >= 0 ? ["good", "Favourable"] : (house === 4 || house === 8 || house === 12) ? ["care", "Go gently"] : ["mixed", "Mixed"]; }
  function lonsAt(ms) {
    var o = {};
    ["Sun", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu"].forEach(function (b) { o[b] = sidLon(b, ms); });
    return o;
  }
  function findEvents(start, end, step) {
    var ev = [], prev = lonsAt(start), prevMotion = {};
    for (var ms = start + step; ms <= end; ms += step) {
      var cur = lonsAt(ms);
      for (var b in cur) {
        if (signOf(cur[b]) !== signOf(prev[b])) ev.push({ ms: ms, body: b, type: "sign", sign: signOf(cur[b]) });
        if (b !== "Sun" && b !== "Rahu") {
          var mo = norm(cur[b] - prev[b] + 180) - 180;
          if (prevMotion[b] !== undefined && (mo < 0) !== (prevMotion[b] < 0)) ev.push({ ms: ms - step, body: b, type: mo < 0 ? "retro" : "direct" });
          prevMotion[b] = mo;
        }
      }
      prev = cur;
    }
    return ev;
  }
  function period() {
    var now = new Date(), s, e;
    if (TR.mode === "day") {
      var p = TR.date.split("-").map(Number); s = new Date(p[0], p[1] - 1, p[2]).getTime();
      var isToday = new Date(s).toDateString() === now.toDateString();
      return { start: s, end: s + 86400000, ref: isToday ? now.getTime() : s + 43200000, step: 0,
        label: new Date(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (isToday ? ", now" : ", at noon"), word: "today" };
    }
    if (TR.mode === "month") {
      s = new Date(TR.year, TR.month, 1).getTime(); e = new Date(TR.year, TR.month + 1, 1).getTime();
      return { start: s, end: e, ref: s + 43200000, step: 6 * 3600000, label: "1 " + MONTHS[TR.month] + " " + TR.year + ", the start of the month", word: "month" };
    }
    s = new Date(TR.year, 0, 1).getTime(); e = new Date(TR.year + 1, 0, 1).getTime();
    return { start: s, end: e, ref: s + 43200000, step: 6 * 3600000, label: "1 January " + TR.year + ", the start of the year", word: "year" };
  }
  function shortDate(ms) { return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
  function segments(body, startSign, events, rashi, texts) {
    var segs = [{ ms: null, sign: startSign }].concat(events.filter(function (x) { return x.body === body && x.type === "sign"; }));
    return segs.map(function (sg, i) {
      var lead = segs.length === 1 ? "" : i === 0 ? "<b>At the start:</b> " : "<b>From " + shortDate(sg.ms) + ":</b> ";
      return "<p>" + lead + texts[houseFrom(sg.sign, rashi) - 1] + "</p>";
    }).join("");
  }
  function generic(body, sign, rashi) {
    var h = houseFrom(sign, rashi), ok = GOOD[body].indexOf(h) >= 0;
    return LABEL[body] + " is in your " + ORD[h - 1] + " house, " + (ok ? "supporting" : "testing") + " matters of " + HOUSE_THEME[h - 1] + ".";
  }
  function renderTransits() {
    var per = period(), pos = positions(per.ref), p = pos.p, moonSign = signOf(p.Moon.lon);
    var events = per.step ? findEvents(per.start, per.end, per.step) : [];
    var shown = TR.mode === "year" ? events.filter(function (x) { return x.type !== "sign" || ["Mars", "Jupiter", "Saturn", "Rahu"].indexOf(x.body) >= 0; }) : events;
    if (state.rashi === null) state.rashi = moonSign;
    var r = state.rashi;
    $("today-h").textContent = "Planets on " + per.label;
    ["day", "month", "year"].forEach(function (m) { $("mode-" + m).classList.toggle("active", TR.mode === m); $("mode-" + m).setAttribute("aria-pressed", TR.mode === m); });
    $("pick-day").hidden = TR.mode !== "day"; $("pick-month").hidden = TR.mode !== "month"; $("pick-year").hidden = TR.mode === "day";

    var diff = norm(p.Moon.lon - p.Sun.lon), ti = Math.floor(diff / 12), n = nakOf(p.Moon.lon), wd = new Date(per.ref).getDay();
    var tithi = ti === 14 ? "Purnima (full moon)" : ti === 29 ? "Amavasya (new moon)" : (ti < 15 ? "Shukla " : "Krishna ") + TITHI[ti % 15];
    $("panchang").innerHTML = [["Vara", VARA[wd][0] + ", day of " + VARA[wd][1]], ["Tithi", tithi], ["Nakshatra", NAK[n.i] + ", pada " + n.pada], ["Moon in", RASHI[moonSign]], ["Sun in", RASHI[signOf(p.Sun.lon)]]]
      .map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("");

    var rows = GRAHA.map(function (g) { var q = p[g[0]]; return { key: g[0], abbr: g[2], sign: signOf(q.lon), retro: q.retro }; });
    Chart.draw($("r-chart"), state.style, r, chartItems(rows), "Transits\n" + shortDate(per.ref), "Rashi");
    $("transit-note").textContent = "Houses are counted from " + RASHI[r] + ", the selected rashi.";

    $("r-events-h").hidden = !per.step; $("r-events-note").hidden = TR.mode !== "year";
    $("r-events-note").textContent = "Sign changes of Mars, Jupiter, Saturn and Rahu, and every change of direction. Switch to Month for the faster planets.";
    $("r-events").innerHTML = !per.step ? "" : shown.length ? shown.map(function (ev) {
      return "<li><b>" + shortDate(ev.ms) + "</b> " + LABEL[ev.body] + (ev.type === "sign" ? " enters " + RASHI[ev.sign] + ", your " + ORD[houseFrom(ev.sign, r) - 1] + " house" : ev.type === "retro" ? " turns retrograde" : " turns direct") + "</li>";
    }).join("") : "<li>No planet changes sign or direction in this " + per.word + ".</li>";

    var toneBody = TR.mode === "day" ? "Moon" : TR.mode === "month" ? "Sun" : "Jupiter";
    $("rashi-grid").innerHTML = RASHI.map(function (name, i) {
      var tone = toneFor(toneBody, houseFrom(signOf(p[toneBody].lon), i));
      return '<button type="button" data-rashi="' + i + '" aria-pressed="' + (i === r) + '"><b>' + name + '</b><small>' + RASHI_EN[i] + '</small><span class="tone ' + tone[0] + '">' + tone[1] + '</span></button>';
    }).join("");

    var tone = toneFor(toneBody, houseFrom(signOf(p[toneBody].lon), r)), body;
    if (TR.mode === "day") {
      body = "<p>" + MOON_TEXT[houseFrom(moonSign, r) - 1] + "</p><p>" + generic("Sun", signOf(p.Sun.lon), r) + " " + generic("Jupiter", signOf(p.Jupiter.lon), r) + " " + generic("Saturn", signOf(p.Saturn.lon), r) + "</p>";
    } else if (TR.mode === "month") {
      body = segments("Sun", signOf(lonsAt(per.start).Sun), events, r, SUN_TEXT) +
        "<p>" + ["Mars", "Mercury", "Venus"].map(function (b) { return generic(b, signOf(p[b].lon), r); }).join(" ") + "</p>" +
        "<p>" + JUP_TEXT[houseFrom(signOf(p.Jupiter.lon), r) - 1] + "</p>";
    } else {
      var st = lonsAt(per.start);
      body = "<h3>Jupiter this year</h3>" + segments("Jupiter", signOf(st.Jupiter), events, r, JUP_TEXT) +
        "<h3>Saturn this year</h3>" + segments("Saturn", signOf(st.Saturn), events, r, SAT_TEXT) +
        "<h3>Rahu and Ketu</h3><p>" + generic("Rahu", signOf(p.Rahu.lon), r) + " Ketu sits opposite, in your " + ORD[houseFrom(signOf(p.Ketu.lon), r) - 1] + " house, asking you to loosen your grip on " + HOUSE_THEME[houseFrom(signOf(p.Ketu.lon), r) - 1] + ".</p>";
    }
    var trows = GRAHA.map(function (g) {
      var s = signOf(p[g[0]].lon), h = houseFrom(s, r), ok = GOOD[g[0]].indexOf(h) >= 0;
      return "<tr><td>" + g[1] + (g[1] === g[0] ? "" : " <span class='muted'>" + g[0] + "</span>") + "</td><td>" + RASHI[s] + "</td><td class='num'>" + ORD[h - 1] + "</td><td><span class='tone " + (ok ? "good'>Supportive" : "mixed'>Testing") + "</span></td><td style='white-space:normal;min-width:180px'>" + HOUSE_THEME[h - 1] + "</td></tr>";
    }).join("");
    var title = TR.mode === "day" ? "Rashifal for the day" : TR.mode === "month" ? "Rashifal for " + MONTHS[TR.month] + " " + TR.year : "Rashifal for " + TR.year;
    $("reading").innerHTML = "<span class='label'>" + title + "</span><h2>" + RASHI[r] + " <span class='muted' style='font-size:14px'>" + RASHI_EN[r] + "</span></h2>" +
      "<p><span class='tone " + tone[0] + "'>" + tone[1] + "</span></p>" + body +
      "<h3>Where the grahas are for you</h3><div class='scroll'><table><thead><tr><th>Graha</th><th>Transiting</th><th class='num'>Your house</th><th>Effect</th><th>Touches</th></tr></thead><tbody>" + trows + "</tbody></table></div>";
  }

  // ---- tabs and wiring --------------------------------------------------
  var TABS = ["birth-chart", "transits", "rashifal"];
  function route() {
    var h = location.hash.slice(1); if (TABS.indexOf(h) < 0) h = "birth-chart";
    TABS.forEach(function (t) {
      $("tab-" + t).hidden = t !== h;
      if (t === h) $("nav-" + t).setAttribute("aria-current", "page"); else $("nav-" + t).removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }
  var placeBox = Places.attach($("f-place"), $("place-list"), $("place-status"));
  $("t-month").innerHTML = MONTHS.map(function (m, i) { return '<option value="' + i + '">' + m + '</option>'; }).join("");
  $("birth-form").addEventListener("submit", function (e) { 
    e.preventDefault();
    function go() { if (draw()) { save(); $("k-result").scrollIntoView({ behavior: "smooth", block: "start" }); return true; } return false; }
    if ($("f-manual").checked || !$("f-place").value.trim() || findCity($("f-place").value)) return go();
    // Typed but not picked: look it up, and show the choices when it could be more than one place.
    function after() { if (!go() && !findCity($("f-place").value)) { $("f-place").focus(); placeBox.show(); } }
    Places.load().then(after, after);
  });
  $("f-manual").addEventListener("change", syncManual);
  $("rashi-grid").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; state.rashi = +b.getAttribute("data-rashi"); renderTransits(); });
  ["day", "month", "year"].forEach(function (m) { $("mode-" + m).addEventListener("click", function () { TR.mode = m; renderTransits(); }); });
  $("t-date").addEventListener("change", function () { if ($("t-date").value) { TR.date = $("t-date").value; renderTransits(); } });
  $("t-month").addEventListener("change", function () { TR.month = +$("t-month").value; renderTransits(); });
  $("t-year").addEventListener("change", function () { var y = parseInt($("t-year").value, 10); if (y >= 1900 && y <= 2100) { TR.year = y; renderTransits(); } });
  window.addEventListener("hashchange", route);

  window.Kundli = {
    setStyle: function (s) { state.style = s; renderChart(); if (state.chart || state.rashi !== null) renderTransits(); }
  };

  var today0 = new Date();
  TR.date = today0.getFullYear() + "-" + ("0" + (today0.getMonth() + 1)).slice(-2) + "-" + ("0" + today0.getDate()).slice(-2);
  TR.month = today0.getMonth(); TR.year = today0.getFullYear();
  $("t-date").value = TR.date; $("t-month").value = TR.month; $("t-year").value = TR.year;

  route();
  if (!A || !E) { $("f-err").textContent = "The astronomy library did not load, so charts cannot be calculated."; return; }
  var restored = load();
  syncManual();
  if (!restored || !draw()) { if (G) G.setChart(0, {}, ""); renderTransits(); }
})();
