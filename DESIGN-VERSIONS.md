# Design versions

## Version #1 — 13 December 2026

Baseline before further navigation and header experiments.

- Snapshot branch: `design/version-1`
- Exact commit: `c45dad798df70bd602c6043cf145d26e37d6e6e0`
- Includes the existing archive functionality, large cover panel, original LQP logo, design switcher, light/dark/automatic appearance, and all current palettes including Ubuntu and KDE Oxygen.
- Keep the snapshot branch unchanged. Continue experiments on main or separate experimental branches.
- To restore the website, restore `site/` from this exact commit and publish a new commit on main; do not rewrite history. Other documents and later archive data should be reviewed before a full restoration.
- Browser-local palette, font and mode selections are preferences, not part of this snapshot. Reset in Design restores the baseline defaults (Lagoon, Plex, light).

## Preferences for subsequent experiments

- No video.
- Keep the existing LQP logo.
- Santa Fe Institute's menu is a promising reference: https://www.santafe.edu/
- Preserve the current archive functionality.
- Number later agreed reference versions so designs can be compared or restored.

## Version #2 — 13 December 2026

- Open, compact title header on the page background, original logo, and thin colour rule.
- Upcoming and latest workshops appear immediately after the heading, side by side on wider screens.
- Full introduction retained below the workshop highlights.
- Palette, typography, light/dark controls and archive functionality retained; no video or decorative photographs.
- Version #1 remains preserved on its snapshot branch.

## Navigation experiment — 13 December 2026

The workshop sidebar appears only in Programmes. Overview, Talks, Statistics and
Sources use a centred content area without the workshop browser. Mobile retains
the collapsible browser within Programmes. The main top navigation is unchanged.

## Logo experiment — 13 December 2026

Georgia serif LQP lettering inside a larger, thin causal diamond with clear inner
space. The SVG lettering uses the active palette's ink, the border its accent;
light/dark mode therefore needs no opaque background. The original PNG remains
available in assets and in the saved design versions. No decorative arcs.

A subtler inner diamond adds a warm palette accent; Oxygen uses muted orange.

## LQP2 feed icon alternative — 13 December 2026

The double-cone icon experiment is preserved in `design-experiments/double-cone-feed-icons/`, with restoration notes and a full snapshot commit. The live preview uses the plain document, calendar, person and briefcase icons again.
