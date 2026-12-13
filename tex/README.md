# LQP workshops — native TeX edition

This is genuine editable XeLaTeX: all programme text, timetables, headings,
statistics and mathematics are typeset by TeX. The source does not embed images
of programme pages. Python is **not** needed to compile or edit the document.

## Start here

See [the editing and build guide](HOWTO-LQP-TeX.md). Run `make all` to produce:

- **LQP workshops - complete history.pdf**: programmes and recovered abstracts.
- **LQP workshops - compact history.pdf**: programmes, with links to the complete history.
- **LQP workshops - speaker index.pdf**: counts and workshop references by speaker.

The main source filenames use hyphens; the Makefile supplies the readable PDF
filenames. `cover.tex` contains the introduction and workshop announcements.
`frontmatter.tex` contains the chronology and statistics. `venue-map.tex` and
`assets/workshop-venues.pdf` provide the printable map and linked city index.

Both history editions include all 619 documented talks in chronological
programmes. The complete edition also includes the recovered abstracts.

## Change the look

At the top of `theme.tex`, change:

```tex
\providecommand{\LQPFont}{gelasio}       % plex, inter, brill, custom
\providecommand{\LQPPalette}{oxygen} % lagoon, blue, plum
```

Gelasio, Plex and Inter font files are included, with their SIL Open Font Licences.
Brill uses a locally installed copy and is not redistributed. For another font,
choose `custom` and edit `\LQPCustomFont` and `\LQPCustomHeadingFont`.
The included Latin Modern Math font has the GUST Font Licence.

The named colours are defined immediately below the settings. Change their
six-digit HTML values to set your own palette. The logo definition is also in
this file; replace it with an `\includegraphics` command to use another mark.

`\LQPBodySize`, `\LQPBodyLeading`, `\LQPCompactSize` and
`\LQPCompactLeading` control the programme typography. `\LQPRowGap`,
`\LQPColumnGap`, `\LQPPageMargin` and `\LQPLogoWidth` control spacing.
Larger fonts or margins can require another page: inspect the PDF after changes.

## Edit the content

Edit the individual `.tex` files directly. The macros `\Day`, `\Talk` and
`\Other` separate headings, presentations and breaks/social events. Empty times
remain a dash. Do not invent times or speakers absent from the source.

The verified source data is retained in `archive-data.json`. The optional
`generate.py` regenerates the TeX content from that JSON; it overwrites the
workshop, abstract, front-matter and main document files, so do not run it after
editing those files unless you intend to regenerate them. It does not overwrite `cover.tex`, the map,
`theme.tex` or `lqp-style.sty`.

Each workshop is treated as one combined programme, including associated
scientific sessions. Workshop 45 is Cardiff (virtual). The 51 recovered
programmes contain 619 talk slots and 620 speaker credits; the joint talk in
LQP49 has two speakers. Workshops 27 and 33 remain explicitly marked as missing.
The optional pre-workshop dinner in LQP46 is included and labelled as such.

The longest joint festival is allowed two pages; ordinary programmes fit one
page in the supplied settings. Abstracts follow the complete programme section,
so they do not interrupt the one-workshop-per-page sequence.

## Logo and comparison sheets

The small black diamond logo follows the selected original-style direction:
bold, distinctive black LQP lettering and a substantial frame. It is included
as `assets/lqp-logo-black.png` and reused by the `\LQPLogoAsset` definition. The
programme text, typography, colour blocks and statistics remain native TeX.
The three `preview-*.tex` files show the same workshop with alternative font and
palette settings; they can be compiled independently.

The separate `LQP-workshops-speaker-index.tex` uses the same theme. Compile it with
XeLaTeX to obtain the updated combined ranking; its `.tex` is independently
editable. Its optional generator is `make_ranking.py`.
