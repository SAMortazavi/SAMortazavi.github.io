# SAM Portfolio — Research & Engineering

Responsive static portfolio for Seyed Abolfazl Mortazavi, combining a scientific-futurist dark theme with a restrained editorial light theme. No dependencies, npm, backend, remote font requests or build step.

## Deploy to the existing GitHub Pages repository

1. Extract the entire ZIP into the **root of your existing local `SAMortazavi.github.io` repository**. Overwrite matching files. The archive has no outer folder and does not include `.git`, so your existing history and remote configuration remain untouched.
2. From the repository root, confirm the changed files with `git status`, then run:

```bash
git add --all
git commit -m "Redesign research and engineering portfolio"
git push origin main
```

If GitHub Pages is configured for a different branch, push to that branch instead. The site should be served at <https://samortazavi.github.io/>. Do not copy the ZIP itself into the repository.

## What's included

- Rebuilt responsive CSS with solid display typography, separate dark and light palettes, scientific illustrations, and layout breakpoints.
- Direct Academic CV and Industry résumé links, publication navigation, a searchable keyboard-accessible command palette (Ctrl/Cmd + K), email copy, project filters, and responsive navigation.
- Subtle one-time section reveals, signal drawing, mouse-responsive card tilt, and hover responses. The footer motion switch and operating-system reduced-motion setting disable movement. No perpetual animation or animation library.
- All existing photography, project images, résumé PDFs, SEO files and GitHub Pages configuration files are retained. The custom 404 page matches the redesign.

## Touch interaction update

- Touch and pen input now trigger brief press/release feedback on buttons, links, selected cards and information panels. Mouse tilt stays separate. Native scrolling and pinch zoom are retained; feedback cancels on movement, scrolling, pointer cancellation or loss of focus.
- Mobile navigation fades and slides open/closed, with an inert closed state. Compact navigation extends through 1100 px on coarse-pointer touch-only tablets. Touch controls have 44 px minimum targets where applicable; search input uses 16 px type to avoid iOS focus zoom.
- OS and site reduced-motion preferences disable animations. The interaction layer does not depend on third-party libraries or vibration APIs.
- Offline Chromium touch emulation tested 320x568, 390x844, 412x915, 844x390, 768x1024, 1024x768 and 1366x1024: touch feedback, scroll cancellation, menu (where compact), theme, filters, reduced motion and horizontal overflow. Desktop pointer tilt and keyboard command palette also passed, with no JavaScript errors. Physical iOS/Android hardware and Safari/WebKit were not available for testing.
- Compared with the previous redesign, only `styles.css`, `script.js` and this README changed.

## Editorial and preservation notes

- Existing education GPAs remain **19.02/20 (M.Sc.)**, **19.07/20 (B.Sc.)**, and **19.38/20 (additional coursework)** by request. The two bundled résumé PDF files are byte-for-byte unchanged. Their differing GPA, mentoring and publication snapshots are intentionally not reconciled in this release.
- Existing scientific and industrial performance claims and study limitations are retained. Mentoring remains 8 current students (1 B.Sc., 6 M.Sc., 1 Ph.D.) and 3 completed B.Sc. theses (20/20, 19/20, 20/20).
- ZiCall is marked **Published** per the site owner's report, at the 2026 17th International Conference on Information and Knowledge Technology (IKT), with IEEE eCF Paper ID 1085. The supplied receipt confirms completion of the IEEE Electronic Publication Agreement, not independently verified IEEE Xplore publication. No DOI or Xplore document ID is claimed; no full author list is displayed. Beyond Silence remains Under Review.
- All diagrams and signal illustrations are illustrative, not experimental data. No images were generated or facial features edited.

## QA performed

- Original extracted files were matched against the RAR's CRC values (25 non-Git files).
- Both résumé PDFs were compared byte-for-byte against the originals. All three education GPA strings were preserved.
- HTML IDs, local anchor targets and referenced local assets were checked. JavaScript syntax checked with Node.js.
- Chromium offline rendering (exact HTML, CSS, JS and original photos inlined for testing) checked 13 viewport widths from 320 to 1440 px, with no horizontal page overflow or JavaScript runtime errors. Light/dark switching, mobile menu, project filters, command palette, pointer tilt, reduced motion and email-copy fallback were exercised.
- Browser policy blocked direct page navigation, so live HTTP deployment, external links, actual PDF opening, and cross-session storage/clipboard behavior could not be verified in this environment. No live GitHub repository was modified. After pushing, confirm both CV links, menu, theme persistence and email copy on the deployed site.
