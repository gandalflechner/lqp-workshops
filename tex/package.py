"""Package the editable sources and current named PDF editions."""
from pathlib import Path
import hashlib
import json
import zipfile
root = Path(__file__).resolve().parent
output = root / 'output'
output.mkdir(exist_ok=True)
files = [p for p in root.rglob('*') if p.is_file()
         and not any(part in ('output', '__pycache__') for part in p.relative_to(root).parts)
         and p.suffix not in ('.fmt', '.aux', '.log', '.out', '.xdv', '.toc', '.pyc')
         and p.name != '.gitignore']
for name in ['complete history', 'compact history', 'speaker index']:
    files.append(output / f'LQP workshops - {name}.pdf')
archive = output / 'LQP workshops - LaTeX source.zip'
manifest = []
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as bundle:
    for path in sorted(files):
        content = path.read_bytes()
        name = path.relative_to(root).as_posix()
        bundle.writestr('LQP-workshops-source/' + name, content)
        manifest.append({'path': name, 'sha256': hashlib.sha256(content).hexdigest()})
    bundle.writestr('LQP-workshops-source/CONTENTS.json', json.dumps(manifest, indent=2))
with zipfile.ZipFile(archive) as bundle:
    assert bundle.testzip() is None
print(f'{len(files)} files; {archive.stat().st_size / 1e6:.2f} MB')
