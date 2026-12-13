# LQP workshop histories: editing and building

Unpack **LQP workshops - LaTeX source.zip**, then open a terminal in
`LQP-workshops-source`, the directory containing `theme.tex` and `Makefile`.
You need a standard TeX installation with **XeLaTeX**.

```sh
make complete   # LQP workshops - complete history.pdf
make compact    # LQP workshops - compact history.pdf
make speakers   # LQP workshops - speaker index.pdf
make all        # All three
```

The PDFs appear in `output/`. Each target runs XeLaTeX twice to resolve links and
page references. To compile without Make, for example:

```sh
mkdir -p output
xelatex -output-directory=output -jobname="LQP workshops - complete history" LQP-workshops-complete-history.tex
xelatex -output-directory=output -jobname="LQP workshops - complete history" LQP-workshops-complete-history.tex
```

Keep the complete and compact PDFs together under these filenames: links from
the compact volume point to the abstract sections in the complete volume.

## Edit the text

- `cover.tex`: introduction, link to LQP2, update date, upcoming and latest workshops.
- `frontmatter.tex`: chronology, page references and statistics.
- `venue-map.tex`: map page, city counts and links to the programmes.
- `workshops/LQP-01.tex` through `LQP-53.tex`: individually editable programmes.
- `abstracts/`: abstract texts and mathematical notation.
- `LQP-workshops-complete-history.tex`: programmes followed by abstracts.
- `LQP-workshops-compact-history.tex`: programmes without the abstract appendix.
- `LQP-workshops-speaker-index.tex`: separate speaker index.

Use the existing `\Day`, `\Talk` and `\Other` commands when editing programmes.
Compile a main document, not an individual workshop file.

## Edit the design

`theme.tex` controls fonts, colours, margins, line spacing and logos. The default
is **Plex / lagoon**, matching the website. Plex, Inter and Latin Modern Math
are bundled with their licences. Brill requires a local installation.

```tex
\providecommand{\LQPFont}{plex}       % plex, inter, brill, custom
\providecommand{\LQPPalette}{lagoon} % lagoon, blue, plum
```

`lqp-style.sty` defines the document layout. Inspect the PDF after changing
font sizes or spacing so programmes continue to fit their pages.

## Map and regeneration

The vector map is bundled as `assets/workshop-venues.pdf`. Compiling the TeX
requires no Python. To update the map or its counts, run `build-venue-map.py`
with Python and matplotlib. It uses bundled public-domain Natural Earth outlines
and approximate host-city coordinates. Cardiff is explicitly marked as virtual.

`generate.py` rebuilds the programmes, abstracts, front matter and main files
from `archive-data.json`; it preserves `cover.tex`, `theme.tex` and the map.
**Do not run it after manual changes to the files it regenerates unless you
intend to replace those changes.** `make_ranking.py` regenerates only the
speaker index. `make package` creates the source ZIP after building the PDFs.

The documentary PDF preserves original programmes and website snapshots; it
is separate from these newly typeset histories. Its historical pages remain
unchanged.

## Current reading style

The published histories use Gelasio (an OFL-licensed Georgia-compatible serif)
with IBM Plex Sans for dates, labels and navigation. The Oxygen-derived colours
are slate blue `42647D`, teal `397F78`, and warm orange `C88D58`.
The serif double-diamond logo is drawn as vectors in `theme.tex`.
The open cover and workshop announcements are in `cover.tex`.
