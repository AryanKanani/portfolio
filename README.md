# Portfolio

Aryan Kanani’s single-page student portfolio uses a warm monochrome palette, a numbered résumé layout, and a draggable student ID. The production build prerenders all eight sections into static HTML. The interactive card loads separately and has a matching static illustration.

## Develop locally

Use Node.js 24 LTS and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For production and browser checks:

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
npm run preview
```

On Linux CI, use `npx playwright install --with-deps chromium`. Browser tests use the production build for layout, navigation, persistence, pointer interaction and fallbacks. A local test fixture supplies sample contact information for clipboard and conditional-link checks. Screenshots are written to `test-results/screenshots/`. GitHub Actions runs the checks on pushes and pull requests.

## Edit the portfolio

All personal content lives in [portfolio.ts](src/config/portfolio.ts).

| Content | How to update it |
| --- | --- |
| Introduction and About | Edit `name`, `initials`, `title`, `intro` and `about`. The supplied copy is editable starter text. |
| Professional links | Set `github`, optional `linkedin`, and the public contact `email`. Adding an email enables the mail link and copy button. The website uses a dedicated contact field independent of Git settings. |
| Résumé | Replace the interim PDF at `public/resume/Aryan_Kanani_CV.pdf` to update the navbar download. To use another filename, set `resume: 'resume/your-file.pdf'`. Setting this field also enables the hero résumé link. |
| Projects | Replace or remove the sample records. Supply a name, summary, tags and any real source or demo URLs. Omit `sample` on real entries. Optional `image` takes a local public asset path or a URL. |
| Skills | Edit the list and set `sampleSkills: false` when the list represents your skills. Add new SVG logos to the typed icon mapping in `src/components/Content.tsx` and extend the icon type. |
| Experience, education, certifications | Add entries to the relevant array. Use `title` for a role, degree or credential, `organization` for the employer, school or issuer, and `dates` for the period. Description, logo and verification URL are optional. Empty lists render a short placeholder. |
| Search and sharing | Edit `seo`. Set an absolute HTTPS `canonical` to the final page URL, including its deployment subdirectory and trailing slash, to generate the canonical link and sitemap. Set `socialImage` to a real sharing image. |

Use project-relative paths for files under `public/`. For example, `public/images/lab.webp` becomes `images/lab.webp` in the configuration. Rebuild after content changes.

## Design and interaction

React, strict TypeScript and Vite power the site. Native CSS handles layout and reduced-motion-aware transitions. Edit the light and dark colors, spacing, type families and shadows in [tokens.css](src/tokens.css). Responsive layouts and button states live in [styles.css](src/styles.css). Space Grotesk, Inter and IBM Plex Mono are served locally through Fontsource. The build includes their font licenses. Interface icons come from Lucide and technology marks from Simple Icons.

The theme follows the operating system until the visitor chooses light or dark. Clear the `portfolio-theme` localStorage key to restore system tracking.

### Suspended ID

- Edit `card` in the content config to change the label, field line and identifier. For an access pass set `variant: 'retro'`. Optionally set `photo: 'images/id-photo.webp'` and put the image in `public/images/`.
- [Face.tsx](src/lanyard/Face.tsx) defines the card artwork shared by the static and live cards. [texture.ts](src/lanyard/texture.ts) turns it into a local GPU texture. The wireframe ridge is drawn procedurally.
- [Scene.tsx](src/lanyard/Scene.tsx) contains the Three.js camera, lighting, ribbon geometry and React Three Rapier rig. Adjust rope segment length, damping and card dimensions here. A constrained spring pulls the card toward the pointer and preserves momentum on release. Touch gestures elsewhere continue to scroll the page.
- The hero displays a static ID during loading, for reduced motion, on context loss, and after sustained slow rendering. On touch and small screens, “Try the 3D card” loads the physics scene on demand. The live scene pauses when offscreen or in a background tab. If it stays static, check the OS motion setting, WebGL 2 availability and hardware acceleration. Reload after restoring graphics support.

## Static deployment

For Vercel or Netlify, select Vite, use Node 24, run `npm run build` and publish `dist/`. For GitHub Pages, upload the **contents of the built directory** as the Pages artifact from a deployment workflow when you choose to publish. Assets use relative paths for project sites such as `/portfolio/`. No backend, environment variables or API keys are required.

The repository workflow and commit conventions are in [AGENTS.md](AGENTS.md).
