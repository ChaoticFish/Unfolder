#!/usr/bin/env python3
"""
Unfolder (mod_unfolder) build script — Chaotic Fish Design Studio.

    python3 build.py                 build, then release through the CFD update server
    python3 build.py --no-release    build only

Steps:
  1. Read the version from mod_unfolder.xml (and check it has <updateservers> and script.php),
     then check the same version appears everywhere else: asset file, CSS and JS headers
     (site and admin), the README's version line and its "### x.y.z" changelog entry, and the demo.
  2. Check CSS property order: alphabetical within each rule (@keyframes skipped).
  3. Minify unfolder.css / unfolder.js / unfolder-admin.css / unfolder-admin.js into the .min files
     Joomla loads, keeping each /*! header. Uses terser and csso when they're on the PATH, else rjsmin/rcssmin.
  4. Copy the current CSS and JS into demo/unfolder-demo.html, so the demo always runs what ships.
  5. Write, in dist/:
       mod_unfolder-<version>.zip         install zip, with script.php's expected-file list filled in
       mod_unfolder-<version>-source.zip  everything: install files, build.py and demo/
       unfolder-demo.html                 the demo, to upload beside the download
     Both zips are deterministic: same files in, same bytes out (fixed dates, sorted names).
     docs/, dist/ and .git never go in either zip.
  6. Call cfd_update.release('mod_unfolder', <install zip>) from the shared generator, found through
     the CFD_UPDATES environment variable (default: sibling folder ../cfd-updates).

Needs Python 3.8+ and either terser + csso (npm i -g terser csso-cli)
or the pure-Python minifiers (pip install rjsmin rcssmin).
"""

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
ELEMENT = 'mod_unfolder'
DEMO = 'demo/unfolder-demo.html'

# Install zip: what Joomla needs, plus the README and licence. The demo goes in the source zip only.
INSTALL = [
    'mod_unfolder.xml', 'script.php', 'services', 'src', 'tmpl', 'forms', 'language', 'media',
    'README.md', 'LICENSE.txt',
]
SOURCE_EXTRA = ['build.py', 'demo', '.gitignore']
SKIP_NAMES = {'.DS_Store', 'Thumbs.db', '__pycache__', '.git', 'docs', 'dist'}

# (source, minified output)
ASSETS = [
    ('media/css/unfolder.css', 'media/css/unfolder.min.css'),
    ('media/js/unfolder.js', 'media/js/unfolder.min.js'),
    ('media/css/unfolder-admin.css', 'media/css/unfolder-admin.min.css'),
    ('media/js/unfolder-admin.js', 'media/js/unfolder-admin.min.js'),
]

ZIP_DATE = (2026, 1, 1, 0, 0, 0)


class BuildError(Exception):
    pass


def read(rel):
    return (ROOT / rel).read_text(encoding='utf-8')


def write(rel, text):
    (ROOT / rel).write_text(text, encoding='utf-8', newline='\n')


def manifest_version():
    root = ElementTree.parse(ROOT / 'mod_unfolder.xml').getroot()
    if root.get('type') != 'module' or root.get('client') != 'site':
        raise BuildError('Manifest is not a site module.')
    if root.find('updateservers') is None:
        raise BuildError('Manifest has no <updateservers>; sites would never be offered updates.')
    if root.findtext('scriptfile') != 'script.php':
        raise BuildError('Manifest does not name script.php as its <scriptfile>.')
    version = (root.findtext('version') or '').strip()
    if not re.fullmatch(r'\d+\.\d+\.\d+', version):
        raise BuildError('Manifest version is missing or not x.y.z: %r' % version)
    return version


def check_versions(v):
    checks = {
        'media/joomla.asset.json': r'"version":\s*"([^"]+)"',
        'media/css/unfolder.css': r'Unfolder v(\d+\.\d+\.\d+)',
        'media/js/unfolder.js': r'Unfolder v(\d+\.\d+\.\d+)',
        'media/css/unfolder-admin.css': r'Unfolder v(\d+\.\d+\.\d+)',
        'media/js/unfolder-admin.js': r'Unfolder v(\d+\.\d+\.\d+)',
        'README.md': r'Version (\d+\.\d+\.\d+)',
        DEMO: r'Unfolder v(\d+\.\d+\.\d+) demo',
    }
    bad = []
    for rel, pattern in checks.items():
        m = re.search(pattern, read(rel))
        if not m or m.group(1) != v:
            bad.append('%s says %s' % (rel, m.group(1) if m else 'nothing'))
    if not re.search(r'^### ' + re.escape(v) + r'\b', read('README.md'), re.M):
        bad.append('README.md has no "### %s" changelog entry' % v)
    if bad:
        raise BuildError('Version %s does not match everywhere:\n  ' % v + '\n  '.join(bad))


def check_css_order():
    bad = []
    for rel in ('media/css/unfolder.css', 'media/css/unfolder-admin.css'):
        css = re.sub(r'/\*.*?\*/', '', read(rel), flags=re.S)
        css = re.sub(r'@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}', '', css)
        css = re.sub(r'@media[^{]*\{', '', css)  # rules inside @media are checked like any other
        for selector, body in re.findall(r'([^{}]+)\{([^{}]*)\}', css):
            names = [p.split(':', 1)[0].strip() for p in re.split(r';(?![^(]*\))', body) if p.strip()]
            if names != sorted(names):
                bad.append('%s: %s' % (rel, selector.strip()[:80]))
    if bad:
        raise BuildError('CSS properties out of alphabetical order in:\n  ' + '\n  '.join(bad))


def header(text):
    m = re.match(r'\s*(/\*!.*?\*/)', text, re.S)
    return m.group(1) + '\n' if m else ''


def minify():
    terser, csso = shutil.which('terser'), shutil.which('csso')
    if terser and csso:
        tool = 'terser + csso'
        js_min = lambda s: subprocess.run([terser, '-c', '-m'], input=s, capture_output=True, text=True, check=True).stdout
        css_min = lambda s: subprocess.run([csso, '--no-restructure'], input=s, capture_output=True, text=True, check=True).stdout
    else:
        try:
            import rcssmin
            import rjsmin
        except ImportError:
            raise BuildError('No minifier. Run: npm i -g terser csso-cli   (or: pip install rjsmin rcssmin)')
        tool, js_min, css_min = 'rjsmin + rcssmin', rjsmin.jsmin, rcssmin.cssmin
    for src, out in ASSETS:
        text = read(src)
        body = re.sub(r'^\s*/\*!.*?\*/', '', text, count=1, flags=re.S)
        mini = (js_min if src.endswith('.js') else css_min)(body)
        write(out, header(text) + mini.strip() + '\n')
    return tool


def refresh_demo():
    """Put the current module CSS and JS into the demo (each block starts with the /*! Unfolder header)."""
    html = read(DEMO)
    for src, tag in (('media/css/unfolder.css', 'style'), ('media/js/unfolder.js', 'script')):
        pattern = re.compile(r'(<%s>\n)/\*! Unfolder v[^\n]*\n.*?(</%s>)' % (tag, tag), re.S)
        if len(pattern.findall(html)) != 1:
            raise BuildError('Could not find the module %s block in %s.' % (tag, DEMO))
        code = read(src).rstrip('\n') + '\n'
        html = pattern.sub(lambda m: m.group(1) + code + m.group(2), html, count=1)
    write(DEMO, html)


def walk(rel):
    path = ROOT / rel
    if path.is_file():
        yield path
        return
    for p in sorted(path.rglob('*')):
        parts = set(p.relative_to(ROOT).parts)
        if p.is_file() and not (parts & SKIP_NAMES) and not (p.name.startswith('.') and p.name != '.gitignore'):
            yield p


def files(entries):
    return sorted({p.relative_to(ROOT).as_posix(): p for rel in entries for p in walk(rel)}.items())


def expected_list(entries):
    """SHA-256 of every installed file except script.php itself, line endings as \\n, as a PHP array body."""
    rows = []
    for name, p in files(entries):
        if name == 'script.php':
            continue
        digest = hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
        rows.append("'%s' => '%s'" % (name.replace("'", "\\'"), digest))
    return ', '.join(rows)


def make_zip(target, entries, stamp=False):
    """Deterministic zip. stamp=True writes script.php with the expected-file list filled in (the install zip)."""
    target.parent.mkdir(exist_ok=True)
    if target.exists():
        target.unlink()
    listing = expected_list(entries) if stamp else ''
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, p in files(entries):
            data = p.read_bytes()
            if stamp and name == 'script.php':
                text = data.decode('utf-8')
                if 'array(/*EXPECTED*/)' not in text:
                    raise BuildError('script.php has no array(/*EXPECTED*/) placeholder for the file check.')
                data = text.replace('array(/*EXPECTED*/)', 'array(' + listing + ')').encode('utf-8')
            info = zipfile.ZipInfo(name, ZIP_DATE)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            info.create_system = 3
            z.writestr(info, data, compresslevel=9)
    with zipfile.ZipFile(target) as z:
        bad = z.testzip()
        if bad:
            raise BuildError('Zip check failed on %s' % bad)
        names = z.namelist()
    if stamp and any(n.startswith(('demo/', 'docs/')) for n in names):
        raise BuildError('The install zip must not contain demo/ or docs/.')


def release(zip_path):
    base = os.environ.get('CFD_UPDATES') or str(ROOT.parent / 'cfd-updates')
    if not (Path(base) / 'cfd_update.py').is_file():
        print('Update server: cfd_update.py not found at %s; skipped. '
              'Set CFD_UPDATES, or run it from the update-server chat with this zip.' % base)
        return
    sys.path.insert(0, base)
    import cfd_update  # noqa: E402
    try:
        cfd_update.release(ELEMENT, str(zip_path))
    except getattr(cfd_update, 'Fail', Exception) as e:
        print('Update server: not released (%s). The zip is built; release it once that is fixed.' % e)


def main():
    v = manifest_version()
    check_versions(v)
    check_css_order()
    tool = minify()
    refresh_demo()

    install = DIST / ('%s-%s.zip' % (ELEMENT, v))
    source = DIST / ('%s-%s-source.zip' % (ELEMENT, v))
    make_zip(install, INSTALL, stamp=True)
    make_zip(source, INSTALL + SOURCE_EXTRA)
    shutil.copyfile(ROOT / DEMO, DIST / 'unfolder-demo.html')

    kb = install.stat().st_size / 1024
    sha = hashlib.sha256(install.read_bytes()).hexdigest()
    print('Minified with %s' % tool)
    print('Built %s (%.0f KB)  sha256 %s' % (install.name, kb, sha))
    print('Built %s and dist/unfolder-demo.html' % source.name)
    print('Tools page: %.0f KB · PHP 8.2+ · Joomla 5.4 and 6' % kb)

    if '--no-release' not in sys.argv:
        release(install)


if __name__ == '__main__':
    try:
        main()
    except BuildError as e:
        sys.exit('Build stopped: %s' % e)
