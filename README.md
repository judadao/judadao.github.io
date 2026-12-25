# Harry Ju Personal Website

Personal website built with Next.js App Router and exported as a static GitHub Pages site.

## Commands

```powershell
npm install
npm run dev
```

Open [the local website](http://127.0.0.1:3000/). The same command starts [the article editor](http://127.0.0.1:3001/) on the loopback interface.

Run the production export tests before deploying.

```powershell
npm run test:e2e
```

Regenerate both two-page PDFs from the shared [English](http://127.0.0.1:3000/resume) and [Traditional Chinese](http://127.0.0.1:3000/resume/zh) print template in `app/resume/Resume.tsx`. Use Chrome on Windows with Microsoft YaHei installed for the Chinese typography. The command builds the site, renders both PDFs and updates the copies in `public/assets` and `out/assets`.

```powershell
npm run pdf:resume
```

## Portfolio and town

Use the language switch on the [portfolio](http://127.0.0.1:3000/?lang=en) or in [Maple Town](http://127.0.0.1:3000/rpg?lang=en). Both routes accept `?lang=zh` and `?lang=en` before the URL fragment and remember the selected language in local storage. The default is Traditional Chinese.

The [home page](http://127.0.0.1:3000/) opens the professional portfolio. Its sections and project categories use fragment URLs. The hardware illustration uses three transparent renders from a single orthographic camera and a 4.8-second assembly loop. The pause control also stops the circuit traces and dial. The reduced-motion layout keeps the illustration still.

After changing a project cover, run `node scripts/generate-project-covers.mjs` to regenerate the responsive AVIF files and inline previews. Commit both `public/assets/optimized/projects/` and `app/site/covers.json` with the originals.

The [RPG page](http://127.0.0.1:3000/rpg) is a separate static route. Choose a building or its envelope to open the article library, skills, personal work, company projects or résumé prompt. B opens the character sheet. Escape closes the active window. Both site modes preview the current language and offer both languages in the download dialog. The browser prepares the files when the dialog opens and only saves a file after a language is chosen.

The town uses layers exported from the author's Ember Souls Godot project. The sky, trees, windmill and street are composed in CSS. All runtime files are local and the website does not require Godot. The indoor scenes load Three.js on demand. See [interface credits](public/THIRD_PARTY.md) for component references.

## Deployment updates

Keep `public/sw.js` at the root of the export. Older versions of the site installed a Vite PWA service worker that can still serve a cached homepage without the update script. When the browser checks the original worker URL, its replacement unregisters itself, removes the old Workbox precache for that scope and reloads controlled homepage tabs. The current site does not register a worker for new visitors.

Each production export writes the same build timestamp into the page and `/version.json`. The standalone `/site-update.js` checks the timestamp when a page opens, returns to the foreground, comes back from browser history, or reconnects. It also checks once a minute while the page is visible. An active video, text input or résumé download prompt defers the update.

When the remote build is newer, the browser replaces the current page using a temporary `__build` query parameter to bypass the cached document. It removes the parameter once that build loads. Existing query parameters, section links and cookies stay intact.

## Academy articles

The [latest articles](http://127.0.0.1:3000/#articles) view shows up to three dated summaries from each collection, with [updates](http://127.0.0.1:3000/#life) first and [technical posts](http://127.0.0.1:3000/#articles/tech) second. A collection's optional `pinnedSlug` in `app/village/articles.json` reserves the first spot in its homepage preview. The remaining spots and the full catalogs follow publication date, newest first. Entries from the same day keep their file order. Each searchable catalog lists six posts at a time.

Use the local editor to create, preview or edit a post. Enter a date, title, categories, summary and body. Separate paragraphs with a blank line and use `##` for section headings. Each optional source link takes one line in the form `Label | https://example.com`. The editor saves to `app/village/articles.json` and rejects changes based on an outdated copy. Saving does not deploy the site.

Collection names and categories live in the JSON file. Keep published slugs stable. The gallery in `app/village/articles.ts` associates slugs with local assets. Both the project entry and the Rostarly update use `public/assets/rostarly-demo.gif`.

The editor manages the Chinese originals. Add or update English titles, summaries and sections under the same slug in `app/village/articles.en.json`. Both languages share dates, links, images and categories. Posts without a translation display the Chinese original.

Run `npm run editor` only if the Next.js dev server was started separately. Run `npm run test:editor` to test the editor with a temporary copy of the posts. GitHub Pages serves only the static export, which contains no editor service.

## Structure

- `app/site/` - professional portfolio, reading view and interaction components
- `app/profile.tsx` - shared education, work history, skills and project descriptions
- `app/rpg/page.tsx` - town entry point
- `app/village/Town.tsx` and `app/village/Village.tsx` - town, character sheet and résumé dialog
- `public/assets/site/` and `public/assets/ember/` - portfolio and town assets
- `app/village/Profile.tsx` - skills, projects and room navigation
- `app/village/Academy.tsx` - article catalog and reader
- `app/village/models.ts` and `app/village/renderer.ts` - Three.js scenes
- `app/globals.css` - site styles
- `public/assets/profile.png` - profile image
- `public/assets/Chinese_CV.pdf` and `public/assets/English_CV.pdf` - downloadable résumés
- `.github/workflows/deploy.yml` - builds and deploys `out/` to GitHub Pages
