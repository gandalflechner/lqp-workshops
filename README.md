# LQP workshops

**[Open the workshop archive](https://gandalflechner.github.io/lqp-workshops/)**

A compact history of the Local Quantum Physics workshops: venues, dates and programmes.
The archive covers 53 workshops, with 51 recovered programmes and 619 scheduled talks.
Programmes for workshops 27 and 33 remain missing. Cardiff's online workshop is
counted as Cardiff (virtual), and associated days are included in each workshop.

## Website

The complete static website is in `site/`. No server, account, API key or build
tool is needed. The PDF archive, individual programmes, original documents,
snapshots, fonts and logo are included in the repository.

- `site/index.html`: page structure
- `site/styles.css`: layout, colours and typography
- `site/app.js`: navigation, search and programme display
- `site/site-config.js`: default theme and optional feature switches
- `site/data/`: archive records, render data, statistics and download links
- `site/assets/`: fonts, logo and mathematical notation
- `site/downloads/`: PDF archives, programmes and supporting files

The chosen appearance is IBM Plex Sans with the lagoon green palette. Design
controls, speaker ranking and source-download links are disabled in
`site/site-config.js`; their implementation is retained for possible later use.

To preview locally, run this from the repository directory:

```sh
python3 -m http.server 8000 --directory site
```

Then open http://localhost:8000. Use a web server rather than opening the HTML
file directly, because the website loads JSON files.

## Publishing

Repository Settings → Pages → Source must be **GitHub Actions**. The workflow
in `.github/workflows/pages.yml` publishes `site/` on pushes to `main` and can
also be started manually from the Actions tab.

The initial migration script and checksummed manifest are retained in `scripts/`
as a record of the transfer from the approved preview. Once imported, publishing
uses the files in this repository and does not download the preview again.

Historical source links intentionally point to their original websites or web
archives. Inclusion of third-party programmes and snapshots does not transfer
their copyright; consult the original source for reuse terms. Bundled fonts
retain their accompanying licences.
