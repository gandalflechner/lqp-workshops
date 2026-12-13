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
- `site/venue-map.js`: interactive city map, coordinates and workshop links
- `site/data/venue-geography.json`: bundled Natural Earth country outlines (public domain)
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

## Venue map

The Statistics view includes a self-contained SVG map with Europe and Germany views.
Map markers use approximate city-centre coordinates, not individual university buildings.
Cardiff is marked as a virtual host. Counts and programme links come from the archive
records, including workshops with missing programmes. Add coordinates in `site/venue-map.js`
when adding a new host city. The map needs no external tiles, API key or tracking requests.

Country outlines are a reduced European subset of Natural Earth’s 1:50m Admin 0
countries data, retrieved from `nvkelso/natural-earth-vector` on 12 December 2026.
[Source](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson) ·
[Public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/).

Upcoming workshop announcements are maintained in `UPCOMING_WORKSHOPS` in
`site/site-config.js`. They appear on the front page and do not change the
historical counts or programme navigation.

## Editable PDF histories

The editable XeLaTeX sources are in `tex/`; see [the build and editing guide](tex/HOWTO-LQP-TeX.md).
Edit `tex/cover.tex` for the printed introduction and workshop announcements.
Run `make -C tex all` to build the complete history, compact history and speaker
index. Run `make -C tex package` for the source ZIP. Published downloads are in
`site/downloads/`, and their website links are set in `site/data/downloads.json`.

## Editing the LQP2 preview text

Edit [`site/lqp2-preview/site-text.md`](site/lqp2-preview/site-text.md) for the front-page copy, all subpage titles/subtitles, the About page, navigation and footer labels, sidebar wording, search labels and buttons. Keep the `## section-name` headings unchanged; edit the text beneath them. Blank lines in `introduction` separate paragraphs, and links use `[label](https://address)`. Separate title lines produce line breaks. Leave `preview-label` empty to hide the preview badge. Keep `{shown}` and `{total}` in the feed-count message. This intentionally supports plain text, paragraphs and links, rather than arbitrary HTML or full Markdown.

Commit changes to `main`; the existing GitHub Pages workflow publishes them. No JavaScript edit or local build is needed for wording changes. Test locally using an HTTP server rather than opening index.html as a file, because the text is fetched at runtime.

Paper, event, job and person records remain in `preview.js`. The former `front-page.md` has been renamed to `site-text.md`; edit the new file. For example, `jobs-page-title` controls “Opportunities” and `jobs-page-description` controls its subtitle. The `about-body` section also supports `###` subheadings and `-` bullet lists.

## LQP54 conference subsite

Published at https://gandalflechner.github.io/lqp-workshops/lqp54/. Edit
[`site/lqp54/site-text.md`](site/lqp54/site-text.md) for the conference copy,
programme and practical information. The `organisers-list` section takes one
`- Name — affiliation` bullet per organiser, with optional `[Name](https://profile-url)`
links. Commit to main to publish. The site uses
the shared LQP2 fonts, logo, palette and system-default dark/light mode.

Only Erlangen and spring 2027 are currently announced; do not replace the
placeholders with unconfirmed dates, speakers or venue details. This directory
is currently part of the workshop repository. Folder-only GitHub write access
has not been set up; a separate repository/deployment is needed before giving
conference organisers independent write access.

## Paper publication metadata

`site/lqp2-preview/paper-details.js` holds verified arXiv IDs and publication
citations/DOIs, separately from the newsfeed posting dates. The December 13,
2026 check covers all 56 preview records: 45 published versions verified,
including five encyclopedia chapters, and 54 direct arXiv records. An absent
publication means no published version was verified, not proof of non-publication.
Source URLs and matching titles/authors are recorded in
`scripts/data/paper-publication-checks.json`. Journal issue years can differ
from online publication dates; the displayed citations use the issue year,
with publisher-confirmed corrections where Crossref conflates them.

## Person profile homepages

Edit [`site/lqp2-preview/people-profiles.json`](site/lqp2-preview/people-profiles.json)
to add an optional homepage to a person's page. Keys are the person's full name,
matching the directory or paper author name; each value is an object containing
`"homepage": "https://example.org/"`. Omit the entry or leave `homepage` empty
to hide the button. Only HTTP(S) links are accepted. Gandalf Lechner's verified
FAU page is included as an example. This is Git-managed profile metadata; the
preview does not yet provide account-based profile editing.

Person pages show compact paper lists (with publication and arXiv links), then
workshop talks, newest first. Their fixed labels live in `site-text.md` under
`person-*` keys. Paper years refer to the existing preview posting dates.
