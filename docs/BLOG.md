# Blog: how it works

Read this file and `docs/CUSTOMER_PROFILE.md` before writing or adding any blog post.

The blog lives at `/blog` (list) and `/blog/<slug>` (post). It is Hebrew only for now: there is no `/en/blog`, and
the "בלוג" link appears only in the Hebrew header and footer. Posts are managed at `/admin`.

## Where posts come from

There are two sources. The public pages show both together, newest first.

1. **Admin (Vercel Blob).** Posts written in `/admin` are saved as one JSON document per post at
   `blog/posts/{id}.json` in the connected Vercel Blob store. Uploaded images go to `blog/images/`.
2. **Repo files (option B).** Markdown files in `content/blog/*.md`, added with a commit. They are bundled into the
   API functions at build time (`scripts/blog-generate.mjs`), so they appear after the next deploy.

If a repo file and an admin post have the same slug, the admin post wins, even when it is a draft. This also gives a
way to hide a repo post without a deploy: create an admin draft with the same slug.

Note: the Blob store is public, so a post's JSON (including drafts) can be read by anyone who knows its exact
address. The addresses contain a random id and are never published, but do not put anything secret in a draft.

## Environment variables (Vercel, Project Settings, Environment Variables)

| Name | Required | What it is |
| --- | --- | --- |
| `BLOG_ADMIN_USER` | yes | Admin user name for `/admin`. |
| `BLOG_ADMIN_PASSWORD` | yes | Admin password. Use a long random one. |
| `BLOG_SESSION_SECRET` | no | Key that signs the session cookie. If empty, a key is derived from the password, so changing the password signs everyone out. |
| `BLOB_READ_WRITE_TOKEN` | yes, automatic | Provided by Vercel when the Blob store is connected to the project. |

Without `BLOG_ADMIN_USER` and `BLOG_ADMIN_PASSWORD`, login always fails with a Hebrew message saying login is not set
up. Never write the real values in any file in the repo. `.env.example` lists the names only.

## Local use

- **The API runs inside `npm run dev`.** The `devApi()` plugin in `vite.config.ts` sends `/api/blog`,
  `/api/blog/<slug>`, `/api/admin/*` and `/sitemap.xml` to the same handlers Vercel runs. It also loads the server
  vars from `.env` and `.env.local` (both git-ignored). `predev` bundles `content/blog/*.md` first.
- **Repo posts need nothing else.** Put `content/blog/<slug>.md` in the folder and run `npm run dev`. A published
  file shows at `/blog`. After editing a file, restart `npm run dev` so it is bundled again.
- **`/admin` locally needs a `.env` file** in the project root with `BLOG_ADMIN_USER`, `BLOG_ADMIN_PASSWORD`,
  optionally `BLOG_SESSION_SECRET`, and `BLOB_READ_WRITE_TOKEN`. Without the token the public blog shows only repo
  posts, and the admin says storage is not connected.
- **Careful: there is one Blob store.** With the token, local `/admin` edits the SAME live store as the site.
  Publishing, editing or deleting locally changes www.tech-shure.dev within a minute. There is no test store.
- **The admin vars are marked Sensitive in Vercel**, so `vercel env pull` cannot fetch them. The owner types them
  into `.env` by hand. Never commit `.env` and never paste the values anywhere else.

### Two ways to add a post

- **Repo file** (`content/blog/<slug>.md`, see option B below): reviewable in git, versioned, goes live with a
  deploy. **Claude always uses this way.**
- **Admin** (`/admin`): no deploy, live within a minute, images uploaded from the browser. **Beni uses this way.**

## Admin usage

1. Open `/admin` and sign in. The session lasts 7 days (httpOnly cookie). Five failed logins from one address lock
   it for 15 minutes.
2. **פוסט חדש** opens the editor: title, address (made from the title, editable), excerpt, content, cover image with
   alt text, Google fields with a preview box, and status.
3. Save as **טיוטה** to keep it hidden, or **מפורסם** to show it on the site. The list also has a quick
   publish / back to draft button, and delete. Deleting a post also deletes its uploaded cover image, and replacing
   a cover deletes the old file, unless another post still uses it. Only our own uploads (files under
   `blog/images/` in the Blob store) are ever deleted, and a failed image delete never fails the save.
4. The "לבדוק לפני פרסום" box lists rule reminders (dashes, banned words, brand spelling, length, internal link).
   It never blocks saving.
5. Changes appear on the site within about a minute (the public API is cached for 60 seconds).

## Option B: adding a post as a file (how Claude adds a post)

1. Write the draft text and show it to Beni. Do not commit a post he has not approved.
2. Create `content/blog/<slug>.md` with this front matter, then the body in the markdown subset below:

```md
---
title: כותרת המאמר
slug: כותרת-המאמר
excerpt: משפט או שניים שמסבירים על מה המאמר. מוצג בכרטיס ובגוגל.
date: 2026-12-01
cover: /blog-images/my-cover.jpg
coverAlt: תיאור קצר של התמונה
status: published
seoTitle: כותרת לגוגל, עד 70 תווים
seoDescription: תיאור לגוגל, עד 170 תווים
---

## כותרת משנה

טקסט...
```

- Required: `title`, `excerpt`, `date` (YYYY-MM-DD, taken as 09:00 Israel time). `slug` defaults to the title.
- `status`: `draft` (default, not shown) or `published`.
- `cover` and `coverAlt` are optional, but `coverAlt` is required when there is a cover. Put repo images in
  `public/blog-images/` and use `/blog-images/<file>` as the cover. Admin uploads use full Blob URLs.
- Optional: `updated` (YYYY-MM-DD) for the last change date.
- Values are plain text on one line; quotes around a value are allowed and removed.
3. Run `npm run build`. The build fails on an invalid file, a duplicate slug, or an en dash or em dash in the post.
4. Commit and deploy. The README.md in `content/blog/` and files starting with `_` are ignored.

## Markdown subset

The content is parsed to React elements only. Raw HTML is never rendered (it shows as text).

| Write | Result |
| --- | --- |
| `## כותרת` / `### כותרת` | Sub heading (the post title is the only h1) |
| blank line | New paragraph (a single line break stays a line break) |
| `**מודגש**` / `*נטוי*` | Bold / italic |
| `[טקסט](/solutions/crm-erp)` | Link. Allowed: `http(s)://`, `mailto:`, `tel:`, site paths starting with `/`, and `#`. Anything else becomes plain text. |
| `- פריט` / `1. פריט` | Bulleted / numbered list |
| `> טקסט` | Quote |
| `![תיאור](https://...)` | Image with caption, on its own line (http(s) or site path only) |
| `---` | Divider |

## Images

- Cover size 1200 x 675 (16:9), JPG or WEBP, ideally under 300 KB. Upload limit 4 MB (PNG, JPEG, WEBP only).
- Only abstract designs or genderless robots. No people, no male or female figures, no real people.
- Always write alt text that describes the image.

## SEO fields

- `seoTitle` (up to 70 characters): the title in Google and link previews. If empty: `<title> | Tech-shure`.
- `seoDescription` (up to 170 characters): the description in Google. If empty: the excerpt.
- Every post gets a canonical address `https://www.tech-shure.dev/blog/<slug>`, Open Graph article tags, a Twitter
  card, and JSON-LD (BlogPosting and BreadcrumbList; author and publisher are the Organization Tech-shure).
- `/sitemap.xml` is generated by `api/sitemap.ts` and includes `/blog` and every published post.
- `/blog` and `/blog/<slug>` are served by `api/blog-page.ts`, which puts the page's title, description, image and
  JSON-LD into the raw HTML, so WhatsApp and other link previews show the post.

## Content rules (must follow)

- Hebrew, written from the business owner's point of view: a business owner talking to a business owner.
- No em dash and no en dash anywhere. Use a comma, a colon or a regular hyphen.
- The brand is written only as **Tech-shure**, in Latin letters. Never in Hebrew letters.
- Never use the words זול or בסיסי. Use מהיר, יעיל, משתלם.
- Modest tone that suits a Haredi reader as well as the general and religious public.
- The service is 24/7. Never mention Shabbat or any day of rest or closing time.
- No personal names, including the owner's.
- Images: no real people. Covers are only abstract designs or genderless robots, no male or female figures.
- 250 to 600 words per post. Practical, one angle per post.
- Link inside the text to the matching solutions page (for example `/solutions/phone-answering`), and end with a short
  call to contact us.
- No text repeated from other pages of the site, and no buzzwords (see `docs/CUSTOMER_PROFILE.md`).
- No promises beyond section 5 of `docs/CUSTOMER_PROFILE.md`. The guarantee line ("if you saw no improvement, you did
  not pay") is NOT published until Beni defines and approves it.
- Every draft text is shown to Beni and approved before it is published.

## Files

- `src/blog/`: post model, validation, slugs, markdown parser, SEO data (shared by the site and the API).
- `src/pages/BlogList.tsx`, `src/pages/BlogPost.tsx`, `src/components/BlogCard.tsx`, `src/components/PostContent.tsx`.
- `src/pages/admin/`: the admin (a separate lazy chunk).
- `api/blog/`, `api/admin/`, `api/blog-page.ts`, `api/sitemap.ts`, helpers in `api/_*.ts`.
- `scripts/blog-generate.mjs`, `config/blog-build.ts`: build steps. `api/*.generated.ts` are git-ignored outputs.

## Pending

- Vercel Hobby allows up to 12 functions per deployment; the site now has 11 (`api/*.ts` without the underscore
  files). Adding more may need merging some of them.
- The failed login limit is in memory per function instance (best effort), not shared between instances.
