# evermore.

> A home for everything you've ever been.


```bash
npm run build
npm start
```

> This workspace ships with a portable Node runtime in `.tools/` (Windows). If `node` is not on your PATH:
>
> ```powershell
> $env:Path="<repo>\.tools\node-v26.13.1-win-x64;$env:Path"
> npm.cmd run dev
> ```

Accounts are created locally on the sign-up screen. A ready-made demo account is also available:

- **Email:** `demo@evermore.local`
- **Password:** `evermore-demo`

New accounts receive clearly marked sample content (entries, photographs, writings, letters and collections) so every screen has something to show. It is fictional, flagged `Sample`, and can be removed in one click from the home banner or from **Settings → Sample content**. Removing samples never touches content you created.

---

## What is inside

### Public site

- **Landing page** — editorial hero with a photo collage, philosophy, product sections, privacy statement and closing call to action.
- **About**, **Sign in / Create account**, and a one-click **demo** route.
- Responsive navigation, light/dark theme, subtle motion and reduced-motion support.

### Authenticated home

- Greeting, today's page, recent entries, "On this day" rediscovery, gentle writing prompts, recent photographs, writings and archive statistics.
- Slim desktop sidebar, mobile header with a bottom nav and a "More" sheet.
- A universal floating **Create** button offering six ways in:
  1. a note
  2. poetry or a story
  3. photographs or video
  4. a recorded voice memory
  5. an important event
  6. a letter to the future

### My Days

- Calendar-style index with search and month grouping.
- A page per date (`/app/days/YYYY-MM-DD`) that can hold **several entries**, never forcing a daily entry.
- Block-based editor: notes, long-form journal, poem, story, quote, photograph, video, audio, event, place and person blocks.
- Rich text (Tiptap), drag-to-reorder blocks, per-entry time and title, tags, captions.
- Debounced autosave with a visible save state; drafts supported in Writings.
- Media can be uploaded from the device, recorded with the microphone, or added from the archive.

### Memories

- Masonry media archive with search, kind filters, tags and sorting.
- Detail view with caption/date/tag editing, download, delete, "Add to a collection" and "Found on these pages".
- Upload flow for photos and video.

### My Writings

- Library of poems, stories, essays, reflections and other pieces.
- Kind filters, search, word counts, draft state.
- A distraction-free reading view and an autosaving editor at `/app/writings/[id]`.

### Life Timeline

- Everything arranged by year and month: entries, milestones and unattached photographs.
- Filters for entries, milestones and photographs; year jump; search.
- Links into **The Day I Lived**.

### Collections

- Albums with a cover, description and chosen memories.
- Add/remove media, edit details, delete; linked days appear beneath the album.
- Share a collection as a private, read-only snapshot link.

### Letters to Future

- Letters sealed until a chosen date, with live countdowns.
- "Ready to open", "Still sealed" and "Read & kept" sections.
- Opening marks `readAt`; letters can be re-read or deleted.



---

## Project structure

```
app/
  page.tsx                 public landing page
  about/                   about page
  auth/                    sign in / create account
  demo/                    demo-account entry point
  shared/                  read-only shared page (decodes the link)
  api/reflect/             optional AI reflection endpoint + status
  app/                     authenticated application
    layout.tsx             app shell guard
    page.tsx               home
    days/                  My Days index and day editor
    day/[date]/            The Day I Lived
    memories/              media archive
    writings/              library and editor
    timeline/              life timeline
    collections/           albums
    letters/               letters to the future
    reflections/           reflection companion
    settings/              account, privacy, export
components/
  app-shell.tsx            sidebar, mobile nav, create button
  entry-editor.tsx         block editor
  create-modal.tsx         six universal creation flows
  rich-text.tsx            shared Tiptap editor
  ui.tsx                   buttons, modals, photo, empty states…
  site-nav.tsx, logo.tsx, …
lib/
  types.ts                 entity interfaces
  db.ts                    IndexedDB stores and helpers
  store.tsx                React context, CRUD, autosave helpers
  auth.ts                  local PBKDF2 accounts and demo account
  seed.ts                  fictional sample content
  dates.ts                 date formatting and calendar helpers
  upload.ts                file → MediaAsset, download helpers
  reflect.ts               on-device reflection and search engine
  share.ts                 snapshot encoding/decoding
  sanitize.ts              allow-list HTML sanitiser for shared pages
public/
  photos/                  local sample photographs
supabase/
  schema.sql               Postgres schema, RLS, storage policies
```

---

## Design system

| Token | Value |
| --- | --- |
| Antique Ivory | `#F0E9DC` |
| Warm Ink | `#42372D` |
| Faded Olive | `#898B72` |
| Dusty Rose | `#C49A91` |
| Old Photograph | `#B7A48B` |
| Deep Walnut | `#302820` |

- **Cormorant Garamond** — display headings and the wordmark
- **Lora** — journal and letter prose
- **DM Sans** — navigation and interface labels

The palette, dark theme, grain texture, prose styling, print styles and reduced-motion rules live in `app/globals.css`.

---





---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build and type-check |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check without emitting files |

---

evermore. — a home for everything you've ever been.
