# Edit the academic site

Edit `index.html` for the profile, news, About, Research, Publications & Talks, Teaching, and footer. Keep the section IDs in sync with the header links. Preserve the paper ID for the link from the coral research entry.

## Add future materials

- **Headshot:** Add the photo under `public/images/` and replace the headshot comment near the name with an image element. Use meaningful alternative text and specify the display dimensions.
- **CV:** Replace `public/cv.pdf` to update both CV links.
- **Poster:** Add the supplied PDF under `public/files/` and link it from its publication entry.
- **Coral manuscript:** Add the public preprint URL to the citation when it is available.
- **Social card:** Replace `public/images/social-card.png` if the share design changes. Update the Open Graph image URL if the filename changes.

Update the footer date when the content changes. Use `npm run build` to typecheck and build before pushing to `main`.
