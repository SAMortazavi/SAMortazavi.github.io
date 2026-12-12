# Seyed Abolfazl Mortazavi

A static research and engineering portfolio for [samortazavi.github.io](https://samortazavi.github.io/). GitHub Pages serves the files directly. The site uses local fonts, images, HTML, CSS and JavaScript. No build step, package installation, backend or API keys are required.

## Preview locally

From the repository root, start a local server.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Open [the local homepage](http://127.0.0.1:3000/). Stop the server with Ctrl+C.

## Publish on GitHub Pages

1. Start with an up-to-date working copy of `SAMortazavi.github.io`. Preserve any pending local changes.
2. Extract the contents of the release ZIP into the repository root. Replace matching site files and keep the existing `.git` directory. The archive includes `.nojekyll` and `.gitattributes`. Keep the ZIP itself outside the repository.
3. Review the changes, then stage the site files and check the staged list.

```sh
git status --short
git add .gitattributes .nojekyll index.html 404.html styles.css script.js signals.js assets Images Resumes robots.txt sitemap.xml README_DEPLOY.md
git diff --cached --stat
```

4. If the staged files match the intended release and the publishing branch is `main`, commit and push.

```sh
git commit -m "Update portfolio, project gallery and responsive signal animations"
git push origin main
```

5. In **Settings → Pages**, check that GitHub Pages uses the root of the publishing branch. After deployment, open the live page, both résumé links and a missing URL to confirm the custom 404 page.

## Maintaining the site

- **Content** lives in `index.html`. The two PDFs under `Resumes/` have separate links. Preserve filename case when replacing them.
- **Projects** use a space-separated `data-tags` value on each project link. The filters and quick navigation read from these cards.
- **Color and layout** live in `styles.css`. The first view uses the dark palette. Theme and motion choices are saved in the visitor’s browser.
- **Interaction** lives in `script.js`. Ctrl+K or Cmd+K opens quick navigation. Arrow keys move through the results, Enter follows a link and Escape closes the dialog. The EEG task selector updates the chart and its accuracy label together.
- **Motion** in `signals.js` responds to touch and pointer input. The hero pauses out of view. The hero and footer controls respect the system’s reduced motion preference.
- **Artwork** under `assets/projects/`, the EEG traces and the waveforms are illustrations. The research section describes the study population and evaluation conditions. The 98.37% figure refers to the image classification project dataset.
- **Sharing** uses `assets/images/preview.jpg` at 1200 × 630 pixels. If moving to a new domain, update the canonical URL, social metadata, structured data, sitemap and robots file.
- **Fonts** are self-hosted DM Sans and Newsreader. The SIL Open Font License files are under `assets/fonts/`.

## Release checks

Browser checks used Chromium and WebKit with simulated phone, tablet and desktop viewports from 320 to 2560 pixels wide. Tests covered touch and keyboard navigation, layout, animation controls, search, project filters and the research chart. Physical device testing remains useful, especially for browser toolbars and landscape display cutouts.
