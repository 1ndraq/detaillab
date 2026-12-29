# DetailLab

A responsive one-page website for a fictional car detailing studio in Warsaw. Portfolio project, built with HTML5, CSS3 and vanilla JavaScript. No frameworks, no build step, no external requests.

The site's language is Polish. DetailLab, its contact details, statistics and customer reviews are invented.

## Features

- **Inspection lamp:** move a light over a black hood and see swirl marks appear, then compare with the corrected side. Drawn live on a canvas.
- **Gallery:** category filters and a lightbox with keyboard arrows, swipe and Escape.
- **Pricing:** three packages, with prices that follow the selected car size.
- **Booking form:** inline validation (Polish and foreign phone numbers, no past dates, no Sundays) and a confirmation screen with a summary. "Book" links preselect the matching service.
- **Navigation:** mobile menu, active-section highlight, smooth scrolling, back-to-top button.
- **Also:** animated statistics, scroll reveals, FAQ accordion.
- **Accessibility:** semantic landmarks, skip link, visible focus, labelled fields and errors, `prefers-reduced-motion` support.
- **Performance:** responsive WebP images, lazy loading, self-hosted fonts.

## Structure

```text
index.html      page content and SEO metadata
style.css       styles, with a table of contents at the top
script.js       one init function per feature
README.md
assets/fonts/   Mona Sans and its licence
assets/img/     images and icons
```

## Run locally

Open `index.html` in a browser, or start a small server in the project folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Publish with GitHub Pages

1. Create a **public** repository on GitHub, for example `detaillab`.
2. Upload the contents of this folder, including `assets`, so that `index.html` sits in the root of the repository. In the browser use **Add file > Upload files**, or run:

   ```bash
   git init
   git add .
   git commit -m "Add DetailLab website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/detaillab.git
   git push -u origin main
   ```

3. Open **Settings > Pages**.
4. Under **Build and deployment**, set the source to **Deploy from a branch**, choose `main` and `/ (root)`, then **Save**.
5. When the deployment finishes, the site is at `https://YOUR-USERNAME.github.io/detaillab/`.

All paths are relative, so the site works in a repository subdirectory. No custom domain or paid hosting is needed.

**Optional, for link previews:** social networks need a full image address. After publishing, change `og:image` in `index.html` to `https://YOUR-USERNAME.github.io/detaillab/assets/img/og.jpg`.

## Known limitation: the form is simulated

GitHub Pages serves static files only, so there is no backend. The form validates the data and shows a confirmation, but **nothing is sent or stored**. The page says so next to the button.

To make it work for real, replace the `setTimeout` call in `initBooking()` (`script.js`) with a `fetch()` request to your own API or a form service, and add a privacy notice.

## Editing

- **Gallery:** add an entry to the `GALLERY` array in `script.js`, with files named `name-800.webp` and `name-WIDTH.webp` in `assets/img`.
- **Package prices:** edit `data-prices` in `index.html` (compact, sedan, SUV) and the visible starting price.
- **Colours and spacing:** edit the variables at the top of `style.css`.
- **Contact and social links:** the phone number and e-mail are deliberately non-working, and the social icons open each platform's home page.

## Credits

- **Images:** 3D renders made for this project in Blender, not photographs. The car is based on [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Paint, materials, lighting and scene were changed. Keep this credit if you reuse the images.
- **Font:** [Mona Sans](https://github.com/github/mona-sans), SIL Open Font License 1.1.
