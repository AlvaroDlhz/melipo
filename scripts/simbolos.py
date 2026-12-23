#!/usr/bin/env python3
"""Baja de Wikimedia Commons las banderas y los escudos de Colombia, con autor y licencia.

Uso: python3 scripts/simbolos.py <lugares.json>   (necesita Pillow)
lugares.json: {"05": {"f": url de la bandera, "e": url del escudo}, …}, sacado de Wikidata
(P41 y P94) por su código ISO 3166-2 (P300) o de la Divipola (P7325).
Se puede cortar y repetir: solo baja lo que falta. Va despacio a propósito, como pide Wikimedia.
"""
import io, json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'public/simbolos'
AGENTE = {'User-Agent': 'melipo-open-source/0.1 python-urllib'}

def pedir(url):
    for intento in range(8):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                raise
            espera = int(e.headers.get('Retry-After') or 0) or 5 * (intento + 1)
            print('Wikimedia pide esperar', espera, 's', flush=True)
            time.sleep(espera)
    raise RuntimeError(f'Demasiados intentos: {url}')

def fichas(nombres):
    q = {'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 250,
         'iiextmetadatafilter': 'LicenseShortName|LicenseUrl|Artist', 'titles': '|'.join('File:' + n for n in nombres)}
    r = json.loads(pedir('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(q)))['query']
    antes = {x['to']: x['from'] for x in r.get('normalized', [])}
    for p in r['pages'].values():
        if 'imageinfo' not in p:
            continue
        i = p['imageinfo'][0]
        m = i.get('extmetadata', {})
        v = lambda k: re.sub(r'\s+', ' ', re.sub('<[^>]+>', '', m.get(k, {}).get('value', ''))).strip()
        yield antes.get(p['title'], p['title'])[5:], {'mini': i['thumburl'], 'pagina': i['descriptionurl'], 'licencia': v('LicenseShortName'), 'enlace': v('LicenseUrl'), 'autor': v('Artist')[:120]}

def main():
    lugares = json.load(open(sys.argv[1]))
    nombre = lambda u: urllib.parse.unquote(u.split('/')[-1]).replace('_', ' ')
    todo = [(que, c, nombre(v[k])) for c, v in sorted(lugares.items(), key=lambda x: (len(x[0]), x[0])) for k, que in (('f', 'bandera'), ('e', 'escudo')) if k in v]
    nombres = list(dict.fromkeys(n for _, _, n in todo))
    guardadas = Path(sys.argv[1]).with_name('fichas.json')
    info = json.loads(guardadas.read_text()) if guardadas.exists() else {}
    faltan = [n for n in nombres if n not in info]
    for i in range(0, len(faltan), 15):
        info.update(fichas(faltan[i:i + 15]))
        guardadas.write_text(json.dumps(info, ensure_ascii=False))
        print('fichas', len(info), 'de', len(nombres), flush=True)
        time.sleep(1)
    print(len(info), 'fichas', flush=True)
    creditos, fallos = {}, []
    for n, (que, codigo, archivo) in enumerate(todo):
        destino = SALIDA / que / f'{codigo}.webp'
        f = info.get(archivo)
        if not f or not f['licencia']:
            fallos.append((que, codigo, 'sin licencia clara'))
            continue
        if not destino.exists():
            try:
                img = Image.open(io.BytesIO(pedir(f['mini']))).convert('RGBA')
                img.thumbnail((192, 128) if que == 'bandera' else (128, 128))
                img.save(destino, 'WEBP', quality=80, method=6)
            except Exception as e:
                fallos.append((que, codigo, str(e)[:80]))
                continue
            time.sleep(0.25)
        creditos[f'{que}/{codigo}'] = [f['autor'], f['licencia'], f['enlace'], f['pagina']]
        if n % 100 == 0:
            print(n, 'de', len(todo), flush=True)
    (SALIDA / 'creditos.json').write_text(json.dumps(creditos, ensure_ascii=False, separators=(',', ':')))
    lista = lambda que: sorted(k.split('/')[1] for k in creditos if k.startswith(que))
    (RAIZ / 'src/datos/simbolos.json').write_text(json.dumps({'banderas': lista('bandera'), 'escudos': lista('escudo')}, separators=(',', ':')))
    print(len(creditos), 'listos;', len(fallos), 'fallos', fallos[:40])

main()
