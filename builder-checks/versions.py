#!/usr/bin/env python3
"""Refresh the version tags after a shared file changes: every "name.js?v=…" and "name.css?v=…" in the pages and scripts
gets the first 10 characters of the file's SHA-256. Run it from the main folder of the site as the last step before a commit:
    python3 builder-checks/versions.py            fixes the tags
    python3 builder-checks/versions.py --check    only lists what is out of date
Files named on the command line limit it to those: python3 builder-checks/versions.py site.js site.css notebook.js calculator.js"""
import glob, hashlib, os, re, sys
args = [a for a in sys.argv[1:] if not a.startswith("-")]
check = "--check" in sys.argv
TAG = re.compile(rb"\?v=[0-9a-f]{10}\b")
NAME = re.compile(rb"[\w.-]+\.(?:js|css)$")
data = {f: open(f, "rb").read() for f in glob.glob("*.html") + glob.glob("*.js")}
first = dict(data)
def tag(name):
    if name not in data:
        if not os.path.exists(name): return None
        return hashlib.sha256(open(name, "rb").read()).hexdigest()[:10]
    return hashlib.sha256(data[name]).hexdigest()[:10]
for turn in range(8):  # a script can name other scripts, so it takes a few rounds
    tags, moved = {}, set()
    for f, text in data.items():
        out, at = [], 0
        for m in TAG.finditer(text):
            n = NAME.search(text, max(0, m.start() - 60), m.start())
            name = n and n.group().decode()
            if not name or args and name not in args: continue
            if name not in tags: tags[name] = tag(name)
            if tags[name] and tags[name].encode() != text[m.start() + 3:m.end()]:
                out += [text[at:m.start() + 3], tags[name].encode()]; at = m.end()
        if out: moved.add(f); out.append(text[at:]); data[f] = b"".join(out)
    if check:
        for f in sorted(moved): print("out of date in", f)
        sys.exit(bool(moved))
    if not moved: break
n = 0
for f in data:
    if data[f] != first[f]: open(f, "wb").write(data[f]); n += 1
print(n, "files updated")
