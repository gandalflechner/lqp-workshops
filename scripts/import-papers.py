#!/usr/bin/env python3
"""Merge a reviewed JSON paper batch. Dry-run by default; existing records are never overwritten."""
import argparse
import datetime
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]

def normalized(value):
    value = unicodedata.normalize('NFKD', value.replace('ß', 'ss')).casefold()
    return ''.join(c for c in value if c.isalnum())

def validate(record):
    for key in ('id', 'title', 'date', 'dateLabel', 'abstract', 'abstractSource'):
        if not isinstance(record.get(key), str) or not record[key].strip():
            raise ValueError(f'Missing {key}: {record.get("id")}')
    datetime.date.fromisoformat(record['date'])
    if not record.get('authors') or not all(isinstance(a, str) and a.strip() for a in record['authors']):
        raise ValueError('Missing authors')
    if not isinstance(record.get('keywords'), list) or not record.get('provenance'):
        raise ValueError('Missing keywords/provenance')
    if datetime.datetime.strptime(record['dateLabel'], '%d %B %Y').date().isoformat() != record['date']:
        raise ValueError('Display date differs from ISO date')
    for url in (record.get('sourceUrl'), record['abstractSource'], (record.get('publication') or {}).get('url')):
        if url and urlparse(url).scheme not in ('http', 'https'):
            raise ValueError('Invalid source URL')
    if record.get('publication') and not all(record['publication'].get(k) for k in ('citation','url')):
        raise ValueError('Incomplete publication metadata')

def merge(current, batch):
    if current.get('schemaVersion') != 1 or batch.get('schemaVersion') != 1:
        raise ValueError('Unsupported schema')
    rows = current['papers'].copy()
    indexes = {key: {} for key in ('id', 'arxiv', 'doi', 'title')}
    def keys(p):
        return {'id': p['id'], 'arxiv': re.sub(r'v\d+$', '', p.get('arxivId') or ''),
                'doi': (p.get('publication') or {}).get('doi', '').lower(), 'title': normalized(p['title'])}
    def register(p):
        for key, value in keys(p).items():
            if value: indexes[key][value] = p
    for p in rows:
        validate(p)
        register(p)
    added, skipped = [], []
    for p in batch['papers']:
        validate(p)
        matches = {indexes[k][v]['id'] for k,v in keys(p).items() if v and v in indexes[k]}
        if len(matches) > 1:
            raise ValueError(f'Conflicting identities need review: {p["title"]}')
        strong = {indexes[k][v]['id'] for k,v in keys(p).items() if k != 'title' and v and v in indexes[k]}
        if matches and not strong:
            raise ValueError(f'Title-only duplicate needs review: {p["title"]}')
        if matches:
            existing = indexes['id'][next(iter(matches))]
            if existing.get('arxivId') and p.get('arxivId') and existing['arxivId'] != p['arxivId']:
                raise ValueError(f'Conflicting arXiv IDs need review: {p["title"]}')
            if normalized(existing['title']) != normalized(p['title']) and existing.get('arxivId') != p.get('arxivId'):
                raise ValueError(f'Conflicting titles need review: {p["title"]}')
            skipped.append(p['id'])
            continue
        if 'legacyIndex' in p:
            raise ValueError('New imports must not assign legacyIndex')
        rows.append(p)
        register(p)
        added.append(p['id'])
    return {**current, 'papers': rows}, added, skipped

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('batch', type=Path)
    parser.add_argument('--data', type=Path, default=ROOT/'site/lqp2-preview/papers.json')
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    result, added, skipped = merge(json.loads(args.data.read_text()), json.loads(args.batch.read_text()))
    if args.apply:
        temporary = args.data.with_suffix('.json.tmp')
        temporary.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n')
        temporary.replace(args.data)
    print(json.dumps({'applied': args.apply, 'added': added, 'skippedExisting': skipped, 'total': len(result['papers'])}))

if __name__ == '__main__':
    main()
