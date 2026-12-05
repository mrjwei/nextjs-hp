# Stage: publish

Turn one Ready vault note into a post on the site, with placeholders for the posts it links to that don't exist yet, then ship it to main through a pull request. Any date: a post dated after today is staged, and the site shows it from its date (SKILL.md, "Staged, then live"). The note itself is never modified here: every change goes into its working copy (SKILL.md, "Note and post stay in sync"), and after-publish writes the copy's body and the note's frontmatter back. The only other vault writes here are a placeholder's note properties (step 4) and images copied into `assets/` (step 3).

## 1. Read and check

- No date check: a future `scheduledAt` is staged, never skipped. "Today" below is `TZ=Australia/Brisbane date +%F`.
- **Restage** (the queue's detail starts `restage`: the note was staged, then edited): the same steps, writing over the note's staged post. Keep from that post whatever the note doesn't decide (tags, part fields, `lead`, case-study fields), and redo the rest from the note. Find what changed with `git diff --no-index <post> <new conversion>` only if you need it for the report.
- Make the working copy: `bash $P/sync.sh copy <note>`. From here on, read and edit the copy, never the note.
- Read the copy in full: frontmatter, body and every image reference (`![[image.png]]` or `![alt](path)`).
- It must be finished. Placeholder text ("TODO", "add example here"), sections that are only a heading, or a bullet skeleton where prose should be → blocked: report what's unfinished. Publishing doesn't write missing content.
- **Translation note** (`translationOf` set): also run `fm.sh` on the original note and on the original's published post at its `sitePath`. Every site frontmatter field except `title`, `summary` and the localised case-study fields (SKILL.md, "Case-study posts") comes from that post, unchanged.
- **Retired** (the note's `sitePath` slug, or the slug this note would get, is in `app/data/retired.json`): blocked. Report it; the author sets the note to Retired, or brings the post back on purpose (SKILL.md, "Retired posts and projects").

## 2. Language and path

- Language: `lang`, else detect it from the body. `en` → `app/writings/posts/`, `ja` → `app/writings/posts-ja/`.
- **Series or project** (exactly one; see SKILL.md). A translation takes its original post's. Otherwise, first match wins:
  1. `note` says which (e.g. `series: ai-agent`, `project: ManualProof`, "put it in the LingoBun project"). It overrides the `series` and `project` properties.
  2. The note sets only one of them: `project`, or a `series` (a topic folder).
  3. The agent's judgment from the post. A write-up of something the author built (its overview, architecture, build decisions, lessons, results) is a project post. A post that teaches a topic and stands on its own for a reader who doesn't care about the project is a series post, even when a project is its running example. Unsure in a manual run → ask.

  Then pick the place. List the folders and the project IDs in use first: `ls app/writings/posts app/writings/posts-ja` and `command grep -rh '^project:' app/writings | sort | uniq -c`. A retired project ID (`projects` in `app/data/retired.json`, e.g. `Strobe`, `Interlixir`) is never used, even when the note sets it: the post becomes a standalone post (no `project`, at the root) or joins a live project, and the note's `project` goes under "Check".
  - Series: an existing folder whose posts have no `project` and that matches the post's topic, else a new folder. Folders are topic series a reader would browse, not broad categories. See `docs/publish.md`.
  - Project: an existing project's ID, else a new project: a new ID (one word, ≤12 chars). The post goes at the root of the locale tree, never in a folder (a project is not a series). Report a new series or project. A new project's lead post sets `tier` (`flagship` for Selected Work, `lab` for Research, Systems & Labs) from `note`; without it, the project lands in `lab` unless its ID is in `FLAGSHIP_PROJECT_IDS` (`lib/content/index.ts`). Report the tier, and whether the project still needs a card thumbnail (`heroImage`) or a lab scope badge (`lib/content/project-display.ts`, code only, outside this pipeline).
- Path, first match wins:
  1. `sitePath` (a translation note always has it: the mirror of the original's path; a note with a placeholder has it too). It must be `app/writings/posts/` (en) or `app/writings/posts-ja/` (ja), then at most one folder, then `<slug>.mdx`. If `series` is also set, the folder must equal it, and the path must fit the choice above (the root for a project post, a series folder for a series post). Otherwise → blocked; don't guess which one is meant.
  2. The folder chosen above, plus the slug below.
- Slug: the title lowercased, punctuation dropped, spaces as hyphens. For a Japanese title, a short English slug that says the same thing (`注文フォームUIUXの改善` → `order-form-ui-ux-improvement`). Slugs must be unique within each locale tree.
- A folder that doesn't exist yet (a new series): create it, and add its EN and JA display titles to `app/data/series.json` (report them). Name new folders in lowercase with hyphens unless the series is a proper name (`LingoBun`, `AWS`).
- If a file already exists at the path:
  - a `placeholder: true` stand-in → replace it, keeping its series and part fields. If the note is single-language (`requireTranslate: false`) and a placeholder for it exists in the other locale, delete that one too (step 6's link check then lists the links to repoint);
  - already this note's post, and this is a `restage` → write over it (step 1);
  - already this note's post, and the note has no `stagedHash` (an earlier run's PR was merged but the run stopped before after-publish) → skip to after-publish;
  - anything else → blocked: don't overwrite.
- The other locale's mirror path (`posts` ↔ `posts-ja`) holds a placeholder for this note (or one is moved there to follow a new series folder) → set its `publishedAt` to this post's (step 6), on this branch. A placeholder keeps the date of the post that first linked to it until then, and the translation will take this post's date.
- A restage that changes the date (or the original's restage, for a translation that's already staged): set the other locale's version of the post to the same `publishedAt` on this branch, and on its note (if it's a translation note, not yet Published) set `scheduledAt` and `publishedAt` to that date and then a fresh `stagedHash` (`sync.sh hash`), so it isn't restaged for this. One date per post (SKILL.md).
- A restage that moves the post (`sitePath` or `series` changed): if its date hasn't come yet, it was never live, so `git mv` both locales' versions, run `refs.mjs move`, and add no redirects; once live, it's an update → blocked: move it with `/update-pipeline` (its step 4).

## 3. Convert to MDX

Skip whatever the note already satisfies. Check the house format with `head -n 40` of one sibling post in the target folder.

- Images: find each one in the note's folder or the vault's `assets/`, copy it to `public/<slug>/`, and write it as below. An embed of `assets/<folder>/file` whose file is already at `public/<folder>/file` (a translation, or an imported post) points there instead, with no copy. For a `.gif`, that published file is `public/<folder>/<name>.webm` (see "Shrink the copies").

  ```mdx
  <figure style={{ textAlign: "center" }}>
    <img src="/<folder>/file.png" alt="…" style={{ marginBottom: "8px" }} />
    <figcaption>Caption, if there is one</figcaption>
  </figure>
  ```

  An image you can't find → blocked. In an embed, text after `|` is the alt text (a number is a width, so ignore it); without it, write the alt text yourself. An italic line directly below an image is its caption. Notes written by the translate stage use both.
- **Shrink the copies**, once every image and video this run copied is in `public/` (and after any split or obfuscation), before writing their markup: `node $P/media.mjs <each file this run copied into public/>`. It changes only those repo copies, never the vault originals:
  - images (`.png`, `.jpg`, `.webp`, a static `.gif`) are capped at 2000 px wide and recompressed in place, under the same file name;
  - an animated `.gif` (or an `.mp4`/`.mov` recording) becomes `<name>.webm` (VP9, at most 2000 px wide), and the copy is deleted. Its output line's second column is the new file: write it with the video markup below, the alt text becoming its `aria-label`.

  Pass only files this run copied: one already in `public/` was shrunk when it was first published, and shrinking it again only loses quality. A non-zero exit → fix and rerun (`Cannot find package 'sharp'` → `npm install`; no `ffmpeg` → `brew install ffmpeg`), else blocked.
- In the working copy, rewrite each image embed in the translate stage's format with the published file name and the alt text you used: `![[assets/<folder>/file.png|alt]]` (an embed with a width keeps `|<width>` instead), and copy the file into the vault's `assets/<folder>/` if it isn't there, from the vault original the note embedded (never the shrunk copy in `public/`, unless the vault has no other copy). Same for videos, with the `aria-label` text. A GIF that became `.webm` keeps its `.gif` embed (`![[assets/<folder>/<name>.gif|description]]`): the vault holds the GIF, the post plays `<name>.webm`. Embeds that are side by side stay on one line; an image you split stays one embed per file.
- Images side by side (several embeds on one line): one figure with a `figure-row` div, which stacks them one per line below 768px and shows a row from 768px (`app/global.css`). No `style` on the images, except a width from the note: those widths become each image's share of the row, as `--row-flex`. An image that would look oversized at full width when stacked (a phone screenshot) gets a `maxWidth` of its natural size. A single image that is itself several screens side by side: split it into one file per screen (crop at the gaps) and use a row.

  ```mdx
  <figure style={{ textAlign: "center" }}>
    <div className="figure-row">
      <img src="/<folder>/a.png" alt="…" style={{ "--row-flex": "289" }} />
      <img src="/<folder>/b.png" alt="…" style={{ "--row-flex": "365" }} />
    </div>
    <figcaption>Caption, if there is one</figcaption>
  </figure>
  ```

- Videos: screen recordings are `.webm` (`![[file.webm]]`, or `![[file.webm|description]]`), copied like images and played like a GIF: muted, looping, with controls. Text after `|` is the description for `aria-label`; without it, write one from the recording (check frames with `ffmpeg -i file.webm -vf "fps=1/2,scale=800:-1,tile=3x3" -frames:v 1 tile.png`, which is also the PII check). An italic line directly below is the caption. An animated GIF, or another video format, is converted to `.webm` by `media.mjs` ("Shrink the copies") and written the same way. Width comes from `app/global.css`.

  ```mdx
  <figure style={{ textAlign: "center" }}>
    <video src="/<folder>/file.webm" aria-label="…" autoPlay loop muted playsInline controls preload="metadata" style={{ marginBottom: "8px" }} />
    <figcaption>Caption, if there is one</figcaption>
  </figure>
  ```
- Remove an H1 that only repeats the title. With several H2 sections, add a table of contents after the frontmatter in the format of existing posts (`- [Heading](#heading)`), with anchors from the headings as written.
- **Case-study components** (SKILL.md, "Case-study posts"): a JSX block in the note whose tag is registered in `components/posts/mdx.tsx` (`<DecisionBlock …>`, `<CaseStudyHeader …>`, …) is copied into the post verbatim: no escaping inside it, no wrapping, no rewriting of its props. Images inside one follow the same rules as any other (the working copy keeps the JSX, with each `src` pointing at the published file). In a JA post, add `lang="ja"` to a `<DecisionBlock>` that doesn't have it (its labels default to English). An unregistered tag, or JSX that won't parse → fix it in the working copy, else blocked. Never turn prose into a component on your own; only the note decides.
- **Hero image**: a `heroImage` from `note` that names a vault file is copied to `public/images/projects/<project-slug>/` (keeping its file name), shrunk with the others below, and `heroImage` becomes its path from `/images/…`. `heroAlt` is required with it: from `note`, else write one.
- Links to other posts: see step 4. Other wikilinks (images aside) → plain text. Callouts → a blockquote or a bold lead-in. Escape bare `<` and `{` outside code and outside case-study components. Leave other standard Markdown as it is.

## 4. Links and placeholders

Every link to another post must resolve in this post's locale. A wikilink is a link to a post when its target is a pipeline note (has `status`; check with `fm.sh`, which takes the wikilink as written), or when the sentence points the reader to it as a separate article ("see [[X]]", "[[X|Part 4]]"). A wikilink to this note's own translation, or a passing mention of a study note, is plain text. Unsure: ask in a manual run; in a scheduled run use plain text and list it under "Check".

For each target, in this post's locale:

- Its note has `status: Retired`, or its slug is in `app/data/retired.json` → plain text, never a placeholder; list it under "Check".
- Its post exists (a real post or a placeholder; its `sitePath`, else look in the target folder) → link to it, without `#heading` if it's a placeholder.
- Only the other locale's version exists, and the target is single-language (`requireTranslate: false`, or a real post whose note doesn't have `requireTranslate: true`) → link to that version, marked the way neighbouring posts mark it (e.g. `(英語)`).
- Otherwise → create the missing placeholder(s): both locales for a target with no post at all, else this locale only. A single-language target gets one, in its note's language.

Creating a placeholder:

- Path: the target note's `sitePath`, else derived as in step 2 from the note's `series`, else the series of this post when the target clearly belongs to it (e.g. its next part), else the agent's choice. The other locale's placeholder mirrors it (`posts` ↔ `posts-ja`).
- Content: copy the format of an existing placeholder (`command grep -rl 'placeholder: true' app/writings`; prefer one in the same folder): title, `slug` (in a folder), `publishedAt` = the target's real post's when one locale already has one, else this post's, a summary starting "Coming soon." / "近日公開。", this post's tags, part fields like its siblings, `project` only for a project's post (its siblings' ID; the placeholder goes at the root), `placeholder: true`, and a body saying it's still being written plus a link to a related published post in the same locale. Base the title and summary on the target note's title and opening lines (`head -n 30`), not the whole note.
- The target note, if it exists, in one edit: `sitePath` = the placeholder path in the note's language (so its publish replaces the placeholder); `status: Drafting` if it has no status; `requireTranslate: true` if both locales got a placeholder and the property is missing. Change nothing else. A target with no vault note gets only the placeholders; report it.

Older `note` instructions like "add placeholder pages for referenced pages that do not exist yet" are covered by this step; nothing extra to do.

## 5. Edit

Make every content change in the working copy first, then the same change in the post, so they read the same. That covers everything below except frontmatter-only `note` instructions (`lead: true`). An image you obfuscate: save the obfuscated file to `public/<folder>/` and `assets/<folder>/` and point the embed at it.

- Proofread and lightly refine: clear typos, grammar, awkward phrasing. English in UK/AU spelling; Japanese in natural written style matching its neighbours. Don't change the argument, opinions or voice. Fix factual errors only when you're sure; keep a list of non-trivial edits for the report.
- A translation note: proofread only. The author has approved its wording.
- PII: find and obfuscate anything identifying (company names, real people's names, email addresses, phone numbers, internal URLs or hostnames, account IDs, including inside images and diagrams) before anything reaches the repo. Replace it with a neutral placeholder or remove it. Scheduled run and unsure → blocked; manual run and unsure → ask.
- Apply every instruction in `note` (e.g. `lead: true` sets that frontmatter field).

## 6. Frontmatter

```mdx
---
title: "…"
slug: "…"            # when the post is in a subfolder
publishedAt: "YYYY-MM-DD"
summary: "…"
tags: ["…"]
---
```

- `title`, `summary`: the note's properties, else the defaults in SKILL.md.
- `publishedAt`: the note's `publishedAt`, else its `scheduledAt`, else today (`TZ=Australia/Brisbane date +%F`) only when `scheduledAt` is missing (a restage keeps the staged post's date then). A note blocked past its scheduled day still takes `scheduledAt`. A translation: the original post's, even if its note says otherwise (see "One date per post" in SKILL.md).
- `tags`: a non-empty array (the build fails otherwise). Reuse keys from `app/data/tags.json`; add a new tag only when none fits. Register a new tag there with colour `hsl(hue, 80%, 40%)` as hex, where hue = (sum of the tag's char codes) mod 360, keeping the file's existing entries and 2-space indentation.
- `project`: the ID chosen in step 2, for a project post only. A series post never has one, even when the note sets `project`. A post in a folder (or in a project's multi-part sequence) also takes `slug`, and `seriesOrder`/`partOf`/`partOfTitle`/`partNumber` when its siblings use them (follow the siblings' numbering, e.g. "Part 3" → 3).
- Other fields (`lead`, `track`, `tier`, case-study fields) come from `note` or a replaced placeholder. A translation takes every field except `title`, `summary` and the localised case-study fields (`heroAlt`, `metricPills`, `role`, `timeline`, `context`, `aiDisclosure`, `client`, `industry`, `duration`) from the original post; those come from the translation note's `note` (the translate stage writes them), and if one is missing there, translate the original's value yourself and list it under "Check". See `docs/publish.md` and `docs/templates/case-study.mdx`. Never add `result`. `metricPills` has at most 3 items (the build fails otherwise). The vault's pipeline properties (`status`, `scheduledAt`, `requireTranslate`, …) never go into the post.

## 7. Build, open a PR, merge

`main` is protected: never commit to it or push it. Every change reaches main through a pull request, merged with `gh`.

1. Branch from an up-to-date main: `git switch -q main && git pull -q --ff-only origin main`, then `git switch -q -C post/<slug>` (or `post/<slug>-ja` / `post/<slug>-en` for a translation). `-C` resets a branch a failed run left behind; its open PR, if any, is reused in step 5.
2. `node $P/links.mjs` prints nothing when every post link resolves. Otherwise fix each line on this branch, even in other posts, as step 4 says, and rerun until it's silent:
   - `placeholder <path>`: create it (its counterpart in the other locale is the model);
   - `relink <file> <url> <new url>`: change the link, and drop a language mark like `(英語)` if the link is now same-locale;
   - `broken <file> <url>`: a typo → fix it; else a missing post → placeholders per step 4.
   - `retired <file> <url>`: the target was retired → turn the link into plain text (in the working copy too when the file is this note's post), never a placeholder.
3. `npm run build > /tmp/publish-pipeline-build.log 2>&1; echo $?` (it regenerates the content index first). Non-zero → read only the errors: `command grep -n -i -m 20 -B2 -A8 'error' /tmp/publish-pipeline-build.log`. Fix failures the post causes (a fix to wording or images goes into the working copy too); one that isn't the post's → blocked: don't open a PR. Also read `command grep -A20 '^check-parity' /tmp/publish-pipeline-build.log` and fix any "identical in EN and JA" line for this post.
   For a project post (it has `project`), then run the route smoke tests against that build: `npm run test:smoke > /tmp/publish-pipeline-smoke.log 2>&1; echo $?`. Non-zero → `command grep -n -m 20 -B2 -A10 -E '✘|Error|failed' /tmp/publish-pipeline-smoke.log`; fix what the post causes, else blocked.
4. Check the post (and a translation's pairing) is indexed: `node -e 'for (const p of require("./app/data/content-index.json").writings) if (p.slug === process.argv[1]) console.log(p.metadata.lang, p.filePath)' <slug>` lists one line per locale version.
5. Restore `public/search-index.json` (Vercel regenerates it), commit with a message like the earlier `post:` commits (a restage: `restage: <title> (<lang>)`), then ship the branch:
   1. `git push -q --force-with-lease -u origin <branch>` (the force only replaces this pipeline branch from a failed run, never main).
   2. Open the PR, or reuse the one already open for the branch: `gh pr view <branch> --json number,state -q 'select(.state=="OPEN").number'`; nothing → `gh pr create --base main --head <branch> --title "<commit subject>" --body "<one line: the post's URL(s), plus any placeholders; for a future date: staged, live on <date>>"`.
   3. Squash-merge it (the repository allows squash merges only, so main gets one commit per PR, titled after it) and delete the branch: `gh pr merge <branch> --squash --delete-branch`. Refused because required checks are still running → `gh pr checks <branch> --watch --fail-fast`, then merge again. A failing check, or a refusal that waiting doesn't fix (e.g. a required review) → blocked: leave the PR open, report it with its URL, and don't go on to after-publish.
   4. Bring local main up to date: `git switch -q main && git pull -q --ff-only origin main`.
6. Go on to after-publish only once the PR is merged: it syncs the note from the working copy and records the staging. A blocked note's working copy is never applied. The note's pipeline isn't finished there (see "Finish the row" in SKILL.md).
