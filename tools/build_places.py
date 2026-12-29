"""Builds places/india.js and places/world.js from GeoNames (CC BY 4.0).
Usage: python -I build_places.py <folder with cities500.zip + admin1CodesASCII.txt> <folder with IN.zip> <output folder>"""
import sys, zipfile, io, re, math, unicodedata, json, collections
G, GI, OUT = sys.argv[1:4]
def rows(z, n): return [l.rstrip('\n').split('\t') for l in io.TextIOWrapper(zipfile.ZipFile(z).open(n), encoding='utf-8')]
def plain(s): return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).strip()
def km(a, b): return 111.2 * math.hypot(a[0]-b[0], (a[1]-b[1]) * math.cos(math.radians(a[0])))
def sound(s):  # same rule as in places.js
    s = plain(s).replace(' ', '').replace('oo', 'u').replace('ee', 'i').replace('w', 'v').replace('y', 'i')
    return re.sub(r'(.)\1+', r'\1', re.sub(r'([bcdgjkpt])h', r'\1', s).replace('z', 's'))
def clean(s): return s.replace('|', ' ').replace('`', "'").replace('\\', '').replace('$', '').strip()
def aliases(r, name, cap):
    out, seen = [], {plain(name)}
    for a in r[3].split(','):
        if not re.fullmatch(r"[A-Za-z][A-Za-z .'\-]{2,29}", a) or (len(a) <= 4 and a.isupper()): continue
        p = plain(a)
        if p in seen or p == plain(name) + ' taluk': continue
        seen.add(p); out.append(p)
    return out[:cap]
st = {l.split('\t')[0]: l.split('\t')[1] for l in open(G + '/admin1CodesASCII.txt', encoding='utf-8')}
C = rows(G + '/cities500.zip', 'cities500.txt')
R = rows(GI + '/IN.zip', 'IN.txt')

# ---- India: every ADM3 (taluk, tehsil, mandal, circle) plus towns ----
fixd = {'Shimoga': 'Shivamogga', 'Bijapur': 'Vijayapura', 'Gulbarga': 'Kalaburagi', 'Belgaum': 'Belagavi', 'Mysore': 'Mysuru', 'Tumkur': 'Tumakuru',
        'Chikmagalur': 'Chikkamagaluru', 'Bangalore Urban': 'Bengaluru Urban', 'Bangalore Rural': 'Bengaluru Rural', 'Vijayanagar': 'Vijayanagara', 'Uttar Kannada': 'Uttara Kannada', 'Chamrajnagar': 'Chamarajanagar'}
def dist(r):
    d = re.sub(r'^District | (District|Division)$', '', d2.get((r[10], r[11]), ''))
    return fixd.get(d, d) if r[10] == '19' else d
d2 = {(r[10], r[11]): r[2] for r in R if r[7] == 'ADM2'}
P = [r for r in R if r[6] == 'P' and r[7] not in ('PPLH', 'PPLQ', 'PPLW')]
byname = collections.defaultdict(list)
for r in P: byname[(r[10], plain(r[2]))].append(r)
bysound = collections.defaultdict(list)
ids500 = {r[0] for r in C if r[8] == 'IN' and r[7] not in ('PPLQ', 'PPLX')}
E = {}  # geonames id of the town (or taluk) -> entry
def add(r, name, taluk):
    e = E.setdefault(r[0], dict(name=clean(name), d=clean(dist(r)), s=st['IN.' + r[10]], lat=float(r[4]), lon=float(r[5]), pop=int(r[14]) if r[6] == 'P' else 0, al=aliases(r, name, 12), t=0))
    e['t'] |= taluk; return e
for r in P:
    if r[0] in ids500 or int(r[14]) > 0:
        if 'IN.' + r[10] in st: add(r, r[2], 0)
for r in P:
    if r[0] in E: bysound[(r[10], r[11], sound(r[2]))].append(r)
A3 = [r for r in R if r[7] == 'ADM3']; matched = 0
for r in A3:
    base = re.sub(r' (Taluk|Taluka|Tehsil)$', '', r[2]); c = (float(r[4]), float(r[5]))
    near = [(p, km(c, (float(p[4]), float(p[5])))) for p in byname[(r[10], plain(base))]]
    near = [x for x in near if x[1] <= 30 and (x[0][11] == r[11] or x[1] <= 12)]
    if near:  # use the town itself rather than the middle of the taluk
        p = max(near, key=lambda x: (int(x[0][14]), -x[1]))[0]; add(p, p[2], 1); matched += 1
    else:
        alt = [p for p in bysound[(r[10], r[11], sound(base))] if km(c, (float(p[4]), float(p[5]))) <= 25]
        if alt:  # same town, spelled differently (Sullya / Sulya)
            e = add(alt[0], alt[0][2], 1); matched += 1
            other = base
            if e['pop'] < 100000: other, e['name'] = e['name'], clean(base)
            if plain(other) not in e['al']: e['al'].insert(0, plain(other))
        else: add(r, base, 1)
# Newer Karnataka taluks that GeoNames has only as towns, or not at all.
for names, did in ((['Hebri', 'Byndoor'], '569'), (['Mudbidri', 'Mulki', 'Kadaba', 'Ullal'], '575')):
    for n in names:
        for p in byname[('19', plain(n))]:
            if p[11] == did: add(p, p[2], 1); break
        else: print('not found', n)
for n, la, lo, al in (('Brahmavar', 13.4358, 74.7460, ['brahmavara', 'bramhavar']), ('Kapu', 13.2236, 74.7389, ['kaup'])):
    E['x' + n] = dict(name=n, d='Udupi', s='Karnataka', lat=la, lon=lo, pop=0, al=al, t=1)
extra = {'Ho Chi Minh City': ['saigon'], 'Yangon': ['rangoon'], 'Beijing': ['peking'], 'Saint Petersburg': ['leningrad', 'st petersburg'], 'New York City': ['new york', 'nyc'], 'Guangzhou': ['canton'], 'Mudbidri': ['moodabidri', 'moodbidri', 'moodabidre'], 'Bengaluru': ['bangalore', 'bengalooru'], 'Prayagraj': ['allahabad'], 'Gurugram': ['gurgaon'], 'Mumbai': ['bombay'], 'Chennai': ['madras'], 'Kolkata': ['calcutta'],
         'Mysuru': ['mysore'], 'Mangaluru': ['mangalore'], 'Mangalore': ['mangaluru'], 'Mysore': ['mysuru'], 'Hubli': ['hubballi'], 'Puducherry': ['pondicherry'], 'Kochi': ['cochin'], 'Varanasi': ['banaras', 'kashi']}
for e in E.values():
    for a in extra.get(e['name'], []):
        if a not in e['al']: e['al'].insert(0, a)
E_udupi = [e for e in E.values() if e['name'] == 'Udupi']
for e in E_udupi: e['al'] = [a for a in e['al'] if a != 'brahmavar']
L = sorted(E.values(), key=lambda e: (-e['pop'], -e['t'], e['name']))
seen, uniq = set(), []   # drop repeats of one label that sit on top of each other
for e in L:
    k = (plain(e['name']), e['d'], e['s'])
    if k in seen: continue
    seen.add(k); uniq.append(e)
S = sorted({e['s'] for e in uniq}); D = sorted({e['d'] for e in uniq})
def pk(p): return 0 if p <= 0 else max(1, round(math.log10(p) * 10))
def wr(fn, meta, lines):
    s = '/* Place data from GeoNames (geonames.org), CC BY 4.0. Made by tools/build_places.py. */\nPlaces.add(' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ',`' + '\n'.join(lines) + '`);\n'
    open(OUT + '/' + fn, 'w', encoding='utf-8', newline='\n').write(s); print(fn, len(lines), len(s.encode()) // 1000, 'KB')
wr('india.js', dict(cc='IN', states=S, districts=D), ['|'.join([e['name'], str(D.index(e['d'])), str(S.index(e['s'])), '%.3f' % e['lat'], '%.3f' % e['lon'], str(pk(e['pop'])), ','.join(e['al'])]) for e in uniq])
print('taluks', len(A3), 'placed on their town', matched, 'taluk entries', sum(e['t'] for e in uniq))
labels = {plain(e['name']) for e in uniq} | {a for e in uniq for a in e['al']}
print('taluk names missing:', [r[2] for r in A3 if plain(re.sub(r' (Taluk|Taluka|Tehsil)$', '', r[2])) not in labels][:20])

# ---- Rest of the world: 50,000 people or more, and every capital ----
W = [r for r in C if r[8] != 'IN' and (r[7] == 'PPLC' or (int(r[14]) >= 50000 and r[7] not in ('PPLX', 'PPLH', 'PPLQ', 'PPLW')))]
W.sort(key=lambda r: -int(r[14]))
oldtz = {'Europe/Kyiv': 'Europe/Kiev'}  # the older name works in every browser
T = sorted({oldtz.get(r[17], r[17]) for r in W}); RG = sorted({st.get(r[8] + '.' + r[10], '') for r in W}); CC = sorted({r[8] for r in W})
wr('world.js', dict(cc='', zones=T, regions=RG, countries=CC), ['|'.join([clean(r[1]), str(RG.index(st.get(r[8] + '.' + r[10], ''))), str(CC.index(r[8])), '%.3f' % float(r[4]), '%.3f' % float(r[5]), str(pk(int(r[14]))), ','.join(extra.get(r[1], []) + aliases(r, r[1], 12) if int(r[14]) >= 400000 else []), str(T.index(oldtz.get(r[17], r[17])))]) for r in W])
