"""Import the approved public archive once, verifying every original file."""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import time
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = json.loads((ROOT / 'scripts/import-manifest.json').read_text())
SITE = ROOT / 'site'


def download(entry):
    relative = Path(entry['path'])
    if relative.is_absolute() or '..' in relative.parts:
        raise ValueError(f'Unsafe path: {relative}')
    target = SITE / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    supplied = ROOT / 'scripts/import-overrides' / relative
    if supplied.exists():
        data = supplied.read_bytes()
        if hashlib.sha256(data).hexdigest() != entry['sha256']:
            raise ValueError(f'Checksum mismatch in supplied source: {relative}')
        target.write_bytes(data)
        return
    if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == entry['sha256']:
        return
    url = MANIFEST['source'] + urllib.parse.quote(entry['path'])
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, headers={'User-Agent': 'LQP-archive-migration/1.0'})
            with urllib.request.urlopen(request, timeout=90) as response:
                data = response.read()
            if len(data) != entry['size'] or hashlib.sha256(data).hexdigest() != entry['sha256']:
                raise ValueError(f'Checksum mismatch: {relative}')
            target.write_bytes(data)
            return
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def update_links():
    import pymupdf
    old = MANIFEST['source'].rstrip('/')
    new = MANIFEST['destination'].rstrip('/')
    changed = 0
    for path in SITE.rglob('*'):
        if path.suffix in {'.html', '.css', '.js', '.json', '.md', '.svg'}:
            text = path.read_text()
            if old in text:
                path.write_text(text.replace(old, new))
        elif path.suffix == '.pdf':
            with pymupdf.open(path) as document:
                dirty = False
                for page in document:
                    for link in page.get_links():
                        uri = link.get('uri', '')
                        if uri.startswith(old + '/'):
                            link['uri'] = new + uri[len(old):]
                            page.update_link(link)
                            dirty = True
                            changed += 1
                if dirty:
                    document.saveIncr()
    (SITE / '.nojekyll').touch()
    print(f'Updated {changed} PDF links to GitHub Pages.')


if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(download, MANIFEST['files']))
    print(f'Verified {len(MANIFEST["files"])} imported files.')
    update_links()
