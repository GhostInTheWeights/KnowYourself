# Astrology: birth chart, transits and rashifal

A small local web app that combines two earlier tools: the **Janam Kundli** app (birth details to chart and predictions) and the **Gochara** transit reader. It has three tabs:

- **Birth chart**: enter your date, time and place of birth. The app calculates your lagna chart, planet positions and Vimshottari dasha periods. At the top is **"Your life in one paragraph"**: your current period of life, Sade Sati status, partner, likely marriage age, suitable work and the major life-changing ages. Detailed sections follow below it.
- **Your astrology, broken down** (on the Birth chart tab): 20 points from Sun to Lilith, each with its meaning and the reason, for example "Because your Sun is in Aquarius". It can show Vedic or Western signs.
- **Transits**: the Gochara house-by-house transit reading for any date or month. It uses the birth chart you generated.
- **Rashifal**: day, month or year readings by Moon sign, with the panchang and the planet changes in that period.

Everything runs in your browser. It needs no installation, no internet and no account.

**Open it online: https://ghostintheweights.github.io/KnowYourself/**

Built by [Sudarshan](https://www.instagram.com/extraterostrial).

## How to open it on your computer

1. Double-click **`start.bat`**, or double-click **`index.html`**.
2. The app opens in your default browser (Chrome or Edge recommended).

## How to use it

**Step 1: Generate your birth chart**
1. On **Birth chart**, enter your date, time and place of birth. For the place, type a few letters and pick from the suggestions: every Indian taluk or sub-district listed by GeoNames, and cities of 50,000 or more people abroad. If yours is missing, pick the nearest town or tick the box to enter coordinates.
2. Click **Generate birth chart**. The app calculates every planet; you never enter planets yourself.
3. Switch between **North Indian** and **South Indian** above the chart. Every house is titled House 1 to House 12, and **How to read the chart** explains each one.
4. Your details are saved in this browser, so next time the chart is already there.

**Step 2: Choose a date (Transits tab)**
1. Choose **Specific date** or **Whole month**.
2. Pick the date or month. The time defaults to 12:00 IST. The time mostly matters for the Moon, which moves about 13° a day.
3. Click **Calculate transits**.

**Step 3: Read the results**
- **Charts**: your birth chart next to the transit chart for the chosen date. Use **North Indian / South Indian** above the charts to switch style. In month mode, the buttons above the charts switch between the 1st, 15th and last day of the month.
- **Position table**: each planet's sign, degree, nakshatra and pada; its house counted from your ascendant and from your natal Moon; and whether it is retrograde or combust.
- **Changes during the month** (month mode only): sign changes, plus the dates planets turn retrograde or direct.
- **Main themes**: Saturn (including Sade Sati, Ashtama and Kantaka Shani), Jupiter from your ascendant and Moon, the Rahu–Ketu axis, retrogrades, Jupiter or Saturn returns, and which houses are most active.
- **House-by-house reading**: for each of the 12 houses, what it represents, which planets were there at birth, which planets transit it now and how that is traditionally read. Each transit is read three ways: from the ascendant, from the Moon (gochara), and by its contact with your natal planets. Special aspects of Mars, Jupiter and Saturn are listed too.

## How the positions are calculated

- **Zodiac**: sidereal (Vedic), Lahiri / Chitrapaksha ayanamsa, 23°51′25″ at J2000 plus precession (the Swiss Ephemeris / Jagannatha Hora convention).
- **Planets**: the [astronomy-engine](https://github.com/cosinekitty/astronomy) library v2.1.19 (MIT licence), stored in `lib/` so the app works offline. Positions are geocentric and apparent.
- **Rahu / Ketu**: the mean lunar node, which is always retrograde. Some apps show the "true" node instead, which can differ by up to about 1.5°.
- **Chiron and asteroids**: NASA JPL Horizons positions every 10 days, interpolated.
- **Lilith**: the mean lunar apogee (mean Black Moon Lilith). **North / South Node**: same as Rahu / Ketu.
- **Places**: [GeoNames](https://www.geonames.org/) (CC BY 4.0), trimmed into `places/` by `tools/build_places.py`. The lists load only when the place box is used.
- **Houses**: whole-sign, counted from the ascendant sign calculated from your birth time and place.

**Accuracy check** against published Lahiri dates:

| Event | This app | Published |
|---|---|---|
| Makar Sankranti 2025 (Sun into Capricorn) | 14 Jan 2025, 08:55 IST | 09:03 IST (Drik Panchang) |
| Saturn into Pisces | 29 Mar 2025, 22:07 IST | 21:43 (Astromitra) – 23:01 (Jagannatha Hora) |
| Jupiter into Gemini | 14 May 2025, 22:39 IST | 22:36 IST (Astromitra) |
| Jupiter into Cancer / Leo | 2 Jun 2026 / 31 Oct 2026 | 2 Jun 2026 / 31 Oct 2026 |

These all agree to within minutes, which is far finer than needed to place a planet in a sign.

## Files

| File | What it does |
|---|---|
| `index.html`, `style.css` | Page and dark theme |
| `kundli.js`, `kundli.css` | Birth chart and Rashifal tabs, the one-paragraph prediction, and the tab switching |
| `points.js` | The 20-point breakdown: calculation and wording |
| `asteroids.js` | Positions of Chiron, Ceres, Pallas, Juno and Vesta, 1900 to 2050 (NASA JPL Horizons) |
| `app.js` | Transits tab: calculation and the written reading |
| `ephem.js` | Sidereal positions, ayanamsa, nodes, retrograde stations and sign changes |
| `readings.js` | Traditional meanings of houses, planets and transits (edit the wording here) |
| `chart.js` | Draws the North and South Indian charts |
| `lib/astronomy-2.1.19.min.js` | Astronomy engine |

## Note

The readings are traditional Vedic astrology interpretations, offered for reflection. They are not certain predictions, and they are not medical, financial or legal advice.
