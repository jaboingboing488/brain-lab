"""Run every check. Usage: python tests/run_checks.py
Needs Python 3, Node 18+ and Google Chrome. Exit code 1 if anything fails."""
import os, subprocess, sys, json, re, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
fails = []

def say(ok, name, extra=''):
    print(('PASS ' if ok else 'FAIL ') + name + (' - ' + extra if extra else ''))
    if not ok: fails.append(name)

# ---- static checks ----
html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
scripts = re.findall(r'<script>(.*?)</script>', html, re.S)
tmp = os.path.join(tempfile.gettempdir(), 'bl_syntax.js'); open(tmp, 'w', encoding='utf-8').write(scripts[0])
r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True)
say(r.returncode == 0, 'script syntax', r.stderr[:300])
say('Content-Security-Policy' in html, 'content security policy present')
say(len(html) < 2000000, 'page size under 2 MB', str(len(html)))
tracked = subprocess.run(['git', 'ls-files'], capture_output=True, text=True, cwd=ROOT).stdout.split()
texts = {f: open(os.path.join(ROOT, f), encoding='utf-8', errors='ignore').read() for f in tracked
         if f.endswith(('.js', '.html', '.md', '.json', '.py', '.rules', '.yml')) and not f.startswith('vendor/') and f != 'usmap.js'}
# a child's birth year (a year in the 2010s close to a birth word) must not appear in any public file
near = r"(?i)(birth|born)[^\n]{0,40}\b201\d\b|\b201\d\b[^\n]{0,20}(birth|born)"
leaks = [f for f, t in texts.items() if re.search(near, t)]
say(not leaks, 'no birth year in any public file', ', '.join(leaks))
rules = open(os.path.join(ROOT, 'firestore.rules'), encoding='utf-8').read()
say(all('__FAMILY_KEY__' in t and not re.search(r'/fam/[A-Za-z0-9]{20,}', t) for t in (rules, open(os.path.join(ROOT, 'firestore.signin.rules'), encoding='utf-8').read())), 'rules file holds the placeholder, not the secret')
say(not re.search(r'#k=[A-Za-z0-9]{20,}', html), 'no family link in the page')
mf = json.load(open(os.path.join(ROOT, 'manifest.webmanifest'), encoding='utf-8'))
say(all(os.path.exists(os.path.join(ROOT, i['src'])) for i in mf['icons']), 'manifest icons exist')
for js in ('catalog.js', 'usmap.js', 'world.js'):
    r = subprocess.run(['node', '--check', os.path.join(ROOT, js)], capture_output=True, text=True)
    say(r.returncode == 0, js + ' syntax', r.stderr[:300])
sw = open(os.path.join(ROOT, 'sw.js'), encoding='utf-8').read()
tags = set(re.findall(r'\?v=(r[0-9-]+)', html + open(os.path.join(HERE, 'harness.py'), encoding='utf-8').read())) | set(re.findall(r"const V='(r[0-9-]+)'", sw))
say(len(tags) == 1, 'one version tag on the page, the offline cache and the harness', str(sorted(tags)))
say(all("'" + f + "'" in sw for f in ('room3d.js', 'catalog.js', 'usmap.js', 'world.js')), 'offline cache lists every script')
for js in ('tools/firestore.js', 'tools/backup.js', 'tools/restore.js', 'tools/health.js', 'tools/weekly-report.js'):
    r = subprocess.run(['node', '--check', os.path.join(ROOT, js)], capture_output=True, text=True)
    say(r.returncode == 0, js + ' syntax', r.stderr[:300])
for name, f in (('opens offline after install and update', 'sw_offline.test.js'), ('backup, restore, health, sign-in rules', 'tools.test.js'), ('the real network call', 'curl.test.js')):
    r = subprocess.run(['node', os.path.join(HERE, f)], capture_output=True, text=True, encoding='utf-8', errors='replace')
    say(r.returncode == 0, name, '' if r.returncode == 0 else " ".join((r.stdout[-600:] + r.stderr[-300:]).split()))
r = subprocess.run(['node', os.path.join(HERE, 'generator.test.js')], capture_output=True, text=True)
say(r.returncode == 0, 'question generator', (r.stdout[-200:] if r.returncode else ''))

# ---- browser checks: each file runs inside the real page ----
H = os.path.join(HERE, 'harness.py'); B = os.path.join(HERE, 'browser'); S = os.path.join(HERE, 'seeds')
NOW = '2026-10-20T12:00:00-04:00'
runs = [
  ('time zone and day rollover', 'time.js', ['--now', '2026-12-17T21:00:00-05:00']),
  ('holiday countdowns', 'holidays.js', ['--now', '2026-10-18T12:00:00-04:00']),
  ('scoring, one a day, hints, review, levels', 'scoring_review_levels.js', ['--now', NOW]),
  ('sync merge, saved history, migration', 'sync_merge.js', ['--now', NOW, '--seed', os.path.join(S, 'linked.json')]),
  ('what you learned', 'learned.js', ['--now', NOW]),
  ('read aloud', 'audio.js', ['--now', NOW]),
  ('prizes, birthday, kicks, rules shape', 'misc.js', ['--now', NOW]),
  ('home order: affirmation under the mission card', 'home_order.js', ['--now', NOW]),
  ('family card', 'family_card.js', ['--now', NOW]),
  ('calendar dots, tests on top, one readable map', 'calendar_exams_map.js', ['--now', '2026-11-29T18:00:00-05:00']),
  ('offline practice is uploaded later', 'sync_upload.js', ['--now', NOW, '--seed', os.path.join(S, 'linked.json')]),
  ('whole history, in pages, late uploads', 'history.js', ['--now', NOW, '--seed', os.path.join(S, 'linked.json')]),
  ('won prizes stay won', 'relock.js', ['--now', NOW]),
  ('two devices agree and stop writing', 'two_devices.js', ['--now', NOW]),
  ('family sign-in', 'signin.js', ['--now', NOW, '--seed', os.path.join(S, 'linked.json')]),
  ('a new device needs only email and password', 'newdevice.js', ['--now', NOW]),
  ('3D portrait, no flat view button', 'portrait.js', ['--now', NOW, '--size', '820x900']),
  ('levels unlock, never re-lock, and refreshers return', 'levels.js', ['--now', NOW, '--size', '500x900']),
  ('speed with a long history', 'speed.js', ['--now', NOW]),
  ('3D memory stays level', 'gpu.js', ['--now', '2026-11-29T12:00:00-05:00', '--size', '820x900']),
  ('rooms, drawer, surfaces, Christmas and presents', 'rooms.js', ['--now', '2026-12-03T20:00:00-05:00']),
  ('moving things in the flat room', 'drag_flat.js', ['--now', '2026-11-29T12:00:00-05:00']),
  ('moving things in the 3D room', 'drag_3d.js', ['--now', '2026-11-29T12:00:00-05:00', '--size', '820x900']),
  ('test browsers can never reach the real data', 'live_guard.js', ['--now', NOW, '--seed', os.path.join(S, 'linked.json'), '--live-guard-test']),
  ('no sideways scrolling, 360 px phone', 'overflow.js', ['--now', NOW, '--size', '520x900', '--frame', '360x740']),
  ('no sideways scrolling, 320 px phone', 'overflow.js', ['--now', NOW, '--size', '520x900', '--frame', '320x640']),
  ('no sideways scrolling, 820 px iPad', 'overflow.js', ['--now', NOW, '--size', '900x1000', '--frame', '820x1000']),
]
for name, f, args in runs:
    p = subprocess.run([sys.executable, H, os.path.join(B, f)] + args, capture_output=True, text=True, encoding='utf-8', errors='replace', env=dict(os.environ, BUDGET={'drag_3d.js': '20000', 'gpu.js': '30000', 'sync_upload.js': '60000', 'history.js': '60000', 'signin.js': '30000', 'portrait.js': '30000', 'two_devices.js': '30000', 'speed.js': '30000'}.get(f, '6000')))
    say(p.returncode == 0, name, '' if p.returncode == 0 else (p.stdout[-600:] + p.stderr[-200:]).replace('\n', ' '))

print('\n%d failed' % len(fails) if fails else '\nall checks passed')
sys.exit(1 if fails else 0)
