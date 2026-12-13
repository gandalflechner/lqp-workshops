# Paper data

Edit `papers.json`: it is the single source used by the website for titles, authors, dates, keywords, abstracts, arXiv links and journal references. No build is needed.

Each record has an immutable `id`. Prefer `arxiv:<identifier without version>` for new arXiv papers; otherwise use `paper:<unique identifier>`. Do not change an existing ID when metadata changes or a publication appears. `legacyIndex` preserves the old numeric preview links and must never be reassigned. New records do not need it. New links use the stable ID.

- `authors`: ordered array of display names. Future account IDs can be added separately without changing names or paper IDs.
- `date`: ISO date used for ordering; `dateLabel`: corresponding English display date. `dateKind` identifies its meaning. Existing source publication dates must not be interpreted as verified site submission dates.
- `keywords`: array (may be empty).
- `arxivId`: unversioned identifier, or null.
- `abstract` and `abstractSource`: text (including TeX) and its source URL.
- `sourceUrl`: source/open-access record URL.
- `publication`: null if no publication has been verified, otherwise a citation and official URL, plus DOI and other metadata when available. Null does not mean unpublished.
- `provenance`: origin, source listing, verification date and relevant notes. Retain source information on import.

Run `node scripts/tests/papers.test.cjs` from the repository root before pushing. The importer must deduplicate by arXiv ID/DOI and review matching titles rather than assume that a missing identifier means a new paper.

The JSON has `schemaVersion: 1` and a `papers` array. A future database import can map these fields directly; the JavaScript adapter is only for the existing static views. Historical audit files in `scripts/data/` are evidence, not live sources of paper metadata.

## Importing batches

Prepare a reviewed JSON file with the same `schemaVersion` and `papers` shape. Check it with `python scripts/import-papers.py /path/to/batch.json`, then repeat with `--apply` to merge. The importer never overwrites existing records; it skips known identities, rejects ambiguous title-only matches and conflicting identifiers, and requires abstracts and provenance. Run `python scripts/tests/test_paper_import.py` to check importer behavior.

Import progress and access limitations are recorded in `scripts/data/paper-import-status.md`; reviewed candidate records are tracked in `scripts/data/paper-import-queue.json`.
