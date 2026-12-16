#!/usr/bin/env python3
"""Adds a message to the top of the mailing list's notice board (repo root ilmoitustaulu.json).
Usage: python3 lahde/ilmoita.py "Viesti"          (release.sh calls this; with no text it writes a default update note)
       python3 lahde/ilmoita.py --versio 9000.7.0  (the default note for that version)
Keeps every other field (such as "osa3") and the 8 newest messages. A message already on top with the same date is replaced,
so releasing twice in a day leaves one note. The board is shown to the friends before the prank starts: never spoil it."""
import json, os, sys, datetime
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ilmoitustaulu.json')
args = sys.argv[1:]
if args[:1] == ['--versio']:
    v = (args[1].split('.') + ['0', '0'])[1:3]   # 9000.7.1 -> ['7', '1']
    fix = v[1] != '0'
    text = (f'TurboClean päivittyi versioon {v[0]}.{v[1]}' + (': pieniä korjauksia.' if fix else '.')
            + ' Avaa ohjelma kahdesti, niin uusi versio on käytössä.')
else:
    text = ' '.join(args).strip()
if not text: sys.exit('Anna viesti.')
try: board = json.load(open(p, encoding='utf-8'))
except (OSError, ValueError): board = {}
if not isinstance(board, dict): board = {}
msgs = [m for m in board.get('viestit', []) if isinstance(m, dict)]
today = datetime.date.today()
pvm = f'{today.day}.{today.month}.{today.year}'
if msgs and msgs[0].get('pvm') == pvm: msgs.pop(0)
board['viestit'] = ([{'pvm': pvm, 'teksti': text[:300]}] + msgs)[:8]
with open(p, 'w', encoding='utf-8') as f:
    json.dump(board, f, ensure_ascii=False, indent=2); f.write('\n')
print('Ilmoitustaulu:', pvm, text)
