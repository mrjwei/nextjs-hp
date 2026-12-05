# Stage: translate

Write the translation of a staged or Published original as a new vault note in the same folder, then set its status for review or publishing. A staged original (Ready, with `stagedHash`) is translated straight away, so both versions can go live together on its date. This stage changes only the vault, never the repo.

## 1. Source and target

- Read the original's frontmatter (`fm.sh`) and its post at `sitePath` (always set by now: a staged note has it, and a Published note without it goes through `finish` first). If `sitePath` is a list (one note published as several posts), translate each post into its own translation note, named with the post's slug: `<original's name without a ✅ prefix> (JA, <slug>).md`, and record them all in `translation` as a list.
- A retired original (`status: Retired`, or its slug in `app/data/retired.json`) is never translated: report it.
- **Translate from the post on main, not the note's body.** The post is what readers see; a note published before notes were synced, or one whose sync hit a `conflict`, may still lack the publish stage's edits and PII removals.
- Direction from the post's locale: `posts/` (en) → ja, `posts-ja/` (ja) → en. Target path: the same path with `posts` ↔ `posts-ja` swapped, same subfolder and filename. The content index pairs translations by that path.
- Translation note: `<original's name without a ✅ prefix> (JA).md` (or `(EN).md`), in the original's folder.
- Something already exists:
  - the translation note, with `translationOf` pointing at this original (an earlier run stopped part-way) → skip to step 5;
  - a `placeholder: true` stand-in at the target path → not a translation (see Placeholders in SKILL.md): translate as normal, and the publish stage replaces it;
  - any other post at the target path (translated before this pipeline) → import it: write the translation note from that post as in step 3 (status Published, no `reviewFocus`), then do step 5 and set `translated: true` on the original;
  - a note with that name that isn't this original's translation → blocked.

## 2. Translate

- Prose, headings, image alt text and captions. Leave code blocks, inline code, URLs, file names and maths untouched, and text inside images and diagrams too: both versions use the same image files, and that isn't worth reporting. Keep the structure identical: same headings in the same order, same images, same lists and tables.
- Check the style with `head -n 40` of a sibling post in the target locale and follow it: Japanese in です・ます調 unless the neighbours differ, English in UK/AU spelling. Translate recurring terms the way the existing translations do (when unsure, `command grep -rho` the term in the target tree rather than reading posts); keep product names and technical terms in their conventional form.
- Links to other posts: the target locale's version when it exists (a placeholder counts). Else, if the source links to the only version of a single-language post, keep it and mark its language the way neighbouring posts do (e.g. `(英語)`); otherwise keep the link as it is, and the publish stage adds the missing placeholder.
- Case-study components (`<DecisionBlock …>` and the like; SKILL.md, "Case-study posts"): keep the JSX and its structure, and translate only the human-readable text: string props such as `title`, `situation`, `rationale`, `consequence`, `caption`, the items of an `optionsRejected` array, and text children. Leave `src`, URLs and other non-text props unchanged, and set `lang="ja"` (or remove it for English).
- Localised case-study fields in the post's frontmatter (`heroAlt`, `metricPills`, `role`, `timeline`, `context`, `aiDisclosure`, `client`, `industry`, `duration`): translate each one that's set. Keep numbers and arrows as they are, and keep each metric pill short (it's a chip on a card).

## 3. Write the note

Write the body as ordinary Obsidian Markdown, as the original note is written: no table of contents (publish regenerates it) and no MDX wrappers, except case-study components, which stay as JSX (step 2). Each image becomes an embed with its translated alt text, `![[assets/<folder>/file.png|alt text]]`, with its caption, if any, as an italic line directly below. `<folder>/file.png` is the image's path under `public/`. If that file isn't in the vault's `assets/<folder>/` yet, copy it there. A video is embedded the same way with its translated `aria-label` (`![[assets/<folder>/file.webm|description]]`), except a GIF the post plays as `<name>.webm`: keep the original note's `![[assets/<folder>/<name>.gif|…]]` embed, with the translated description. Images in a `figure-row` stay side by side on one line, each with its alt text. Frontmatter:

```yaml
status:
  - Review            # or Ready, see step 4
scheduledAt: …        # the original post's publishedAt: keeps it next to the original on the board
publishedAt: …        # the original post's publishedAt: both versions share the date (and go live together)
title: "…"            # translated
summary: "…"          # the original post's summary, translated
lang: ja              # or en
series: …             # the original's, if any
project: …            # the original post's, if any
sitePath: "…"         # the target path
translationOf: "[[<original's name>]]"
requireTranslate: false
note: "…"            # only when the original post has localised case-study fields: their translations,
                      # `;`-separated `field: value`, arrays as JSON, e.g.
                      # 'role: リードデザイナー; metricPills: ["誤検出 12→0件", "…"]; heroAlt: …'
reviewFocus:
  - "…"
```

## 4. Self-review and status

Compare the translation with the source section by section: nothing left out or added, and numbers, names, code and links unchanged. Fix what you find. Then list in `reviewFocus` only what a human should decide, each as a short quote of the translation plus the reason, for example:
- a source sentence that's ambiguous, where you picked one reading;
- an idiom, joke or cultural reference you adapted rather than translated;
- a term with no established translation on the site, or where you departed from the existing one;
- a passage you restructured substantially.

Don't pad the list: an empty list means a clean translation that publishes without review.

Status from the original's `reviewTranslation` (see SKILL.md): `flagged` → Review if `reviewFocus` has anything, else Ready; `always` → Review; `never` → Ready.

## 5. Link the original

Set `translation: "[[<translation note's name>]]"` on the original. If the translation is Ready, continue with publish for it in this run (staged with the original's date when that's still ahead).
