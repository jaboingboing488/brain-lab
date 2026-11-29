"""Make the ready-to-paste locked database rules.
usage: python tools/make-signin-rules.py FAMILY_UID
Takes the family key from the ready-to-paste rules kept outside the repo (../private/) and writes
../private/RULES-signin-ready-to-paste.txt. Nothing secret is printed and nothing is written inside the repo."""
import os, re, sys
repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
private = os.path.join(os.path.dirname(repo), 'private')
if len(sys.argv) != 2 or not re.fullmatch(r'[A-Za-z0-9]{20,64}', sys.argv[1]):
    sys.exit('Give the family account user ID (Firebase console > Authentication > Users > User UID).')
old = open(os.path.join(private, 'RULES-ready-to-paste.txt'), encoding='utf-8').read()
m = re.search(r'/fam/([A-Za-z0-9]{12,48})/', old)
if not m:
    sys.exit('Could not find the family key in private/RULES-ready-to-paste.txt')
rules = open(os.path.join(repo, 'firestore.signin.rules'), encoding='utf-8').read()
rules = rules.replace('__FAMILY_KEY__', m.group(1)).replace('__FAMILY_UID__', sys.argv[1])
open(os.path.join(private, 'RULES-signin-ready-to-paste.txt'), 'w', encoding='utf-8').write(rules)
print('Written: private/RULES-signin-ready-to-paste.txt (paste it into Firestore > Rules, then Publish).')
