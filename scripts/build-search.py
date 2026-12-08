#!/usr/bin/env python3
"""Genera data/search/index.json a partir de data/office y data/misa.

Uso: python3 scripts/build-search.py
Cada entrada: [fecha, hora, fiesta, texto de búsqueda]. Hora: l, v, o (Oficio) o m (Misa).
El texto reúne salmos, cánticos, antífonas (Horas) y citas bíblicas (Misa).
"""
import glob, json, os, re, html

# La página abre el calendario en noviembre de 2026; no se indexan fechas a las que no se puede ir.
MIN_DATE = '2026-11-01'

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAG = re.compile(r'<[^>]+>')

def clean(s):
    return re.sub(r'\s+', ' ', html.unescape(TAG.sub(' ', s))).strip()

def office_text(raw):
    out = []
    for line in raw.split('\n'):
        kind, _, rest = line.partition('|')
        if kind == '#':
            rest = rest.partition('|')[2]
            if re.match(r'(Salmo|Cántico|Himno|Lectura|Responsorio)', rest):
                out.append(clean(rest))
        elif kind == 'H':
            out.append(clean(rest))
        elif kind == 'A':
            out.append(clean(rest))
    seen, uniq = set(), []
    for t in out:
        if t and t not in seen:
            seen.add(t); uniq.append(t)
    return ' · '.join(uniq)

entries = []
for f in sorted(glob.glob(os.path.join(ROOT, 'data/office/*.json'))):
    date = os.path.basename(f)[:-5]
    if date < MIN_DATE:
        continue
    d = json.load(open(f))
    feast = clean(d.get('feast', ''))
    for key, hour in (('laudesRaw', 'l'), ('visperasRaw', 'v'), ('lecturasRaw', 'o')):
        raw = d.get(key) or ''
        if len(raw) > 500:
            entries.append([date, hour, feast, office_text(raw)])

for f in sorted(glob.glob(os.path.join(ROOT, 'data/misa/*.json'))):
    for date, e in json.load(open(f)).items():
        if not re.match(r'^\d{4}-\d\d-\d\d$', date) or date < MIN_DATE:
            continue
        feast = clean(e.get('feast', ''))
        refs = []
        for k in ('primera', 'salmo', 'segunda', 'evangelio'):
            v = e.get(k)
            if isinstance(v, dict) and v.get('ref'):
                refs.append(clean(v['ref']))
        for b in e.get('bloques') or []:
            if b.get('ref'):
                refs.append(clean(b['ref']))
        entries.append([date, 'm', feast, ' · '.join(refs)])

entries.sort(key=lambda x: (x[0], 'lvom'.index(x[1])))
out = os.path.join(ROOT, 'data/search/index.json')
os.makedirs(os.path.dirname(out), exist_ok=True)
json.dump(entries, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(entries), 'entradas,', os.path.getsize(out) // 1024, 'KB ->', out)
