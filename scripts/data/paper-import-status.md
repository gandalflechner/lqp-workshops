# LQP2 paper import

Updated: 13 December 2026.

- Canonical data: `site/lqp2-preview/papers.json` (schema version 1).
- Existing collection consolidated: 80 papers, all with abstracts; 68 verified journal references.
- First archive batch: 9 candidates reviewed; 7 new papers imported and 2 identified as already present by arXiv identifier.
- Current collection: **87 papers, 87 abstracts, 75 journal references**.
- Each new paper has an explicit link from an indexed LQP2 listing to its arXiv record, with authors/abstracts retrieved from the arXiv API. Journal references were checked against arXiv/Crossref; title changes were reviewed. References retain their metadata source.
- All legacy numeric paper links remain assigned to the original 80 papers. New links use immutable paper IDs.

## Remaining work and access limitation

**The full archive import is not complete.** Direct requests and the available cloud browser return HTTP 403 for LQP2. Their outbound location cannot be selected here. The owner advises that access from Germany, the US, or Switzerland may work; none of those routes has been confirmed in this environment.

Indexed snapshots of `/search?page=3`, `5`, and `6` were accessible; other tested pages returned errors. These snapshots have different crawl dates and overlapping entries. A cached last-page link points to `page=96`, but this is not a verified current inventory or count. Search results alone cannot establish completeness.

Next step: obtain a full paper export from LQP2, or crawl the live archive from a working network route. Inventory all source records, resolve their arXiv/DOI identifiers, retrieve abstracts and journal references, and merge reviewed batches with `scripts/import-papers.py`. Keep non-arXiv records as well. Reconcile source IDs/counts before claiming completion. No background import is running while access is blocked.
