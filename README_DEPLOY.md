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
- The earlier touch-interaction release changed `styles.css`, `script.js` and this README. This revision additionally updates `index.html` and both résumé PDFs.

## Editorial and preservation notes

- The portfolio and Industry Resume retain **19.02/20 (M.Sc.)**, **19.07/20 (B.Sc.)**, and **19.38/20 (additional coursework)**. The Academic CV retains **18.54/20 (M.Sc.)** and **18.94/20 (B.Sc.)**. These differing snapshots are intentionally not reconciled. The GPA values in each respective approved version are preserved.
- Existing scientific and industrial performance claims and study limitations are retained. Mentoring remains 8 current students (1 B.Sc., 6 M.Sc., 1 Ph.D.) and 3 completed B.Sc. theses (20/20, 19/20, 20/20).
- ZiCall is marked **Published** per the site owner's report, at the 2026 17th International Conference on Information and Knowledge Technology (IKT), with IEEE eCF Paper ID 1085. The supplied receipt confirms completion of the IEEE Electronic Publication Agreement, not independently verified IEEE Xplore publication. No DOI or Xplore document ID is claimed; no full author list is displayed. Beyond Silence remains Under Review.
- All diagrams and signal illustrations are illustrative, not experimental data. No images were generated or facial features edited.

## QA performed

- The original repository extraction was checked against the RAR CRC values before the approved portfolio and résumé updates.
- Both résumé PDFs are rebuilt from the included LaTeX sources. The GPA values in each approved résumé version were preserved.
- HTML IDs, local anchor targets and referenced local assets were checked. JavaScript syntax checked with Node.js.
- Chromium offline rendering (exact HTML, CSS, JS and original photos inlined for testing) checked 13 viewport widths from 320 to 1440 px, with no horizontal page overflow or JavaScript runtime errors. Light/dark switching, mobile menu, project filters, command palette, pointer tilt, reduced motion and email-copy fallback were exercised.
- Browser policy blocked direct page navigation, so live HTTP deployment, external links, actual PDF opening, and cross-session storage/clipboard behavior could not be verified in this environment. No live GitHub repository was modified. After pushing, confirm both CV links, menu, theme persistence and email copy on the deployed site.

## Resume sources and reported ASR benchmark
- The two included resume PDFs are generated from the editable LaTeX sources in `Resumes/source/` (Latin Modern Roman for the academic CV and Latin Modern Sans for the industry resume).
- ASR results are retained together: 2.97% WER on evaluated Persian speech, 8.02% WER on evaluated noisy call-center audio, 4.02% Persian WER in bilingual evaluation, and 1.96% English WER on the LibriSpeech test-clean set. Each figure remains tied to its stated evaluation condition.
