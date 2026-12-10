# Aryan Rawat - 3D Portfolio

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Edit content

All portfolio text and project links live in `src/data/portfolio.js`.
Project links from the previous portfolio are stored there, including `lnkd.in` URLs.

## Replace assets

- Resume: replace `public/Aryan_Rawat_Resume.pdf`; keep the filename.
- Profile photo: add `public/images/aryan.jpg`.
- Project images: add them to `public/images/`.
- Social preview: replace `public/og-image.svg` or export it as `og-image.png`.

The website uses the existing WhatsApp number and opens a prefilled WhatsApp message from the contact form.

## Deploy

Netlify uses `netlify.toml` for the Vite build and SPA redirect.
