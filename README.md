<<<<<<< HEAD
# evermore.

> A home for everything you've ever been.

Evermore is a private life-journaling web application: a place for daily pages, photographs, voices, poems, letters to the future, collections and quiet reflections. It is designed as a home, not a social network — there is no feed, no liking, no following and no public profile.

The interface is built with Next.js, React, Tailwind CSS, Tiptap and Motion. By default the app is **local-first**: accounts, entries, media and every other record live in the browser in IndexedDB, so it is fully usable without any backend credentials. A Supabase schema is included for a multi-device deployment.

---

## Running the app

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Production build:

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

### Reflections

- Permission is **off until explicitly allowed**.
- On-device reflection engine: monthly summary, year in review, recurring themes, a personal reflection, life chapters, "On this day".
- Every reflection cites the entries it drew from; entries are never modified.
- Search across the archive in natural language ("Nonna", "the lake", "last summer", "2025").
- Saved reflections can be re-read or deleted.
- If `OPENAI_API_KEY` is set, `/api/reflect` can produce the prose with a strict system prompt: only authorised material, no invented memories, quote with dates, no diagnosis, no edits to originals. Without a key the app quietly falls back to the on-device engine.

### The Day I Lived

- An immersive scrapbook reconstruction of any date (`/app/day/YYYY-MM-DD`).
- Layered hero photographs, chronological moments, all block types, people and places named that day, a "what this day held" summary and previous/next-day navigation.
- Print stylesheet for a paper keepsake.
- Share the day as a self-contained private link, with or without photographs.

### Settings & privacy

- Name, email, account age.
- Light/dark appearance.
- Reflection access toggle and share default.
- Sample-content removal.
- Full JSON export (entries, media as data URLs, collections, writings, letters, reflections).
- Local storage usage estimate.
- Sign out and complete account deletion.

---

## Privacy model

- **Private by default.** Nothing is published; there is no feed, follower count or engagement metric.
- **Local accounts.** Passwords are salted and hashed with PBKDF2 in the browser and never leave the device. Sessions are stored in `localStorage`.
- **Local data.** The database is the IndexedDB store `evermore-db`. Media uploaded from the device is stored as a Blob in the same browser.
- **Sharing is deliberate.** A shared page is a read-only snapshot encoded inside the link (`/shared#…`); it is not stored on a server and cannot be browsed to by others. Removing the original later does not recall a copy already sent.
- **Reflections are gated.** The reflection engine only reads entries when the account setting allows it, and every result lists its sources.
- **Export and deletion** are always available in Settings.

### Honest limits of the local-first build

- Data is tied to the browser profile that created it. Clearing site data removes it.
- There is no cross-device sync, password reset or server-side backup without Supabase.
- Large media may exceed the browser's storage quota. The Settings page shows an estimate.
- Share links are self-contained. Very large days are trimmed to keep URLs practical, and photographs stored only on the author's device are embedded only when small enough.
- The app never sends content to a third party unless an `OPENAI_API_KEY` is configured **and** the user asks for an AI reflection.

---

## Moving to Supabase

1. Create a Supabase project.
2. Apply [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor. It creates `profiles`, `entries`, `media`, `collections`, `writings`, `letters`, `reflections`, `share_links` and `invitations`, enables row-level security on all of them, creates the private `evermore-media` bucket and its owner-only storage policies, and adds an `updated_at` trigger.
3. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and, optionally, `OPENAI_API_KEY`.
4. Replace the local repository calls in `lib/auth.ts` and `lib/store.tsx` with the Supabase client equivalents. The entity shapes in `lib/types.ts` map one-to-one onto the SQL columns (`blocks`/`sources` are `jsonb`, arrays stay arrays).
5. Media: upload to `evermore-media/<user-id>/<media-id>` and store the path in `media.storage_path`. Read it back with short-lived signed URLs; the bucket is private.
6. Sharing: either keep the current self-contained links or write snapshots to `share_links` and read them through `read_shared_page(token)`.
7. Invitations: `invitations` intentionally supports only `reader`/`contributor` roles with an explicit scope, never followers.

Row-level security means the anon key is safe in the browser: every policy is scoped to `auth.uid()`.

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

## Accessibility & behaviour notes

- Keyboard focus styles, semantic landmarks and labelled icon buttons.
- Modals close on Escape and backdrop click; body scroll is locked while open.
- Motion is subtle and disabled under `prefers-reduced-motion`.
- Empty states explain what a section is for instead of showing a blank page.
- Loading, saving, success and error states are visible (autosave indicator, toasts, disabled buttons, confirmations).
- All destructive actions require confirmation.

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
=======
# evermore
>>>>>>> 504994751992868506d890658a8e0838fff0979a
