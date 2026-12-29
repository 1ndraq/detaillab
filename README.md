# DetailLab

A responsive one-page website for a fictional car detailing studio. Portfolio project, built with HTML5, CSS3 and vanilla JavaScript. No frameworks, no build step, no external requests.

The site's language is Polish. DetailLab is not a real company and the prices are examples. The site says so and contains no invented reviews, statistics or contact details.

## Features

- **Inspection lamp:** move a light over a black hood and see simulated swirl marks appear, then compare with the corrected side. Drawn live on a canvas over a photo.
- **Gallery:** category filters and a lightbox with keyboard arrows, swipe and Escape.
- **Pricing:** three packages, with prices that follow the selected car size.
- **Price calculator:** pick services and a car size to see an estimate. It asks for no personal data.
- **Navigation:** mobile menu, active-section highlight, smooth scrolling, back-to-top button.
- **Also:** scroll reveals, FAQ accordion.
- **Accessibility:** semantic landmarks, skip link, visible focus, labelled controls, `prefers-reduced-motion` support.
- **Performance:** responsive WebP images, lazy loading, self-hosted fonts.

## Structure

```text
index.html      page content and SEO metadata
prywatnosc.html privacy page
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


## Privacy

The site collects nothing: no contact form, cookies, analytics or third-party scripts. The calculator runs in the browser. GitHub, as the host, may log visitors' IP addresses. See `prywatnosc.html`.

A booking form was left out on purpose. Collecting names and phone numbers needs a secured backend, a data controller and a privacy policy, which a static demo does not have.

## Editing

- **Gallery:** add an entry to the `GALLERY` array in `script.js`, with files named `name-800.webp` and `name-WIDTH.webp` in `assets/img`.
- **Package prices:** edit `data-prices` in `index.html` (compact, sedan, SUV) and the visible starting price.
- **Colours and spacing:** edit the variables at the top of `style.css`.
- **Calculator prices:** edit `data-price` in `index.html`.

## Credits

- **Photos:** Unsplash and Pexels, used under their licences, cropped and graded. Most visible logos were removed.
  - Avenir Visuals: <https://unsplash.com/photos/s6Nox2FphnI>
  - sofianunezph: <https://www.pexels.com/photo/18161667/>
  - autorecords: <https://www.pexels.com/photo/10199223/>
  - Douglas Fehr: <https://unsplash.com/photos/kMnxNBJ9JQc>
  - orhunruzgaroz: <https://www.pexels.com/photo/6025950/>
  - Lorenzo Hamers: <https://unsplash.com/photos/nDlIe54btMg>
  - bybulatt: <https://www.pexels.com/photo/28571826/>
  - bybulatt: <https://www.pexels.com/photo/28995187/>
  - Zac Nielson: <https://unsplash.com/photos/CsZjHjFN3N8>
  - Zac Nielson: <https://unsplash.com/photos/M5lsL2E4ot0>
  - Zac Nielson: <https://unsplash.com/photos/8k_T1EwTySs>
  - Tuomas Nylund: <https://unsplash.com/photos/fi9zsbf3f5Y>
  - Luke Miller: <https://unsplash.com/photos/7LKRAtDOYU4>
  - mikebird: <https://www.pexels.com/photo/193999/>
  - evgeni-adutskevich: <https://www.pexels.com/photo/15954480/>
  - mintosko: <https://unsplash.com/photos/V4b2j7f1dfc>
- **Font:** [Mona Sans](https://github.com/github/mona-sans), SIL Open Font License 1.1.
Commit changes
