# LQP TeX files — quick HOWTO

## 1. Unpack and compile

Extract `LQP-XeLaTeX-source.zip`. Open a terminal in the extracted **LQP-TeX** folder (the folder containing `theme.tex`). You need a TeX installation with **XeLaTeX**.

To build the complete volume:

```bash
mkdir -p output
xelatex -output-directory=output LQP-complete-TeX.tex
xelatex -output-directory=output LQP-complete-TeX.tex
```

Run twice to resolve page references and links. Open `output/LQP-complete-TeX.pdf`.

Alternatively, the supplied Makefile provides:

```bash
make complete    # Programmes and abstracts
make programmes  # Compact programme volume
make ranking     # Speaker ranking
make all         # All three
```

In a TeX editor, select **XeLaTeX** as the compiler and open the relevant main file, such as `LQP-complete-TeX.tex`. Keep the working directory at the project root. Do not compile individual workshop files directly.

## 2. Change fonts and colours

Edit the existing settings near the top of **theme.tex**, then compile again:

```tex
\providecommand{\LQPFont}{inter}    % plex, inter, brill, custom
\providecommand{\LQPPalette}{blue}  % lagoon, blue, plum
```

Plex and Inter are included. Brill requires a locally installed copy. To use another installed font, choose `custom` and edit `\LQPCustomFont` and `\LQPCustomHeadingFont`.

For your own colours, select `lagoon` and change the six-digit HTML values below the settings, for example:

```tex
\definecolor{LQPTeal}{HTML}{007C78}
\definecolor{LQPBlue}{HTML}{456D91}
\definecolor{LQPGold}{HTML}{B78C4B}
```

The `blue` and `plum` presets override some of these values further down the file.

## 3. Adjust spacing or the logo

Also in **theme.tex**:

- `\LQPBodySize` and `\LQPBodyLeading`: single-column programme text size and line spacing, in points.
- `\LQPCompactSize` and `\LQPCompactLeading`: two-column text.
- `\LQPRowGap`, `\LQPColumnGap`, `\LQPPageMargin`: spacing and margins.
- `\LQPLogoWidth`: logo size on programme pages.
- `\LQPLogoAsset`: the black logo image on programme pages.
- `\LQPCoverLogoWidth` and `\LQPCoverLogo`: the size and logo used on the cover. The cover PNG is an exact copy of the black logo; `decodearray={1 1 1 1 1 1}` makes it white in the PDF without changing its shapes.

After changing fonts or spacing, check that programmes still fit their pages.

## 4. Edit a programme

Open, for example, **workshops/LQP-49.tex**. Edit the text inside `\Day`, `\Talk` and `\Other`, preserving the braces and link identifiers. Abstracts are in **abstracts/**; the cover, chronology and statistics are in **frontmatter.tex**.

Recompile the main document afterwards. No Python is needed for ordinary editing or compilation.

**Do not run `generate.py` after editing the generated TeX files:** it regenerates and overwrites their contents. Keep the compact and complete PDFs together so their companion-file links can work.
