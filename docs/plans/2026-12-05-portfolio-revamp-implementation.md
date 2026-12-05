# Implementation Plan: jessewei.net Portfolio Revamp (Steps 0–5)

**Date:** 2026-12-05  
**Repo:** `/Users/jessewei/projects/nextjs-hp`  
**Source of truth (strategy & human tasks):** Google Drive `My HP/Antigravity Execution Plan and Prompts (Steps 1-5) — jessewei.net`

This file is the distilled, code-only execution spec for Antigravity. Human editorial work, Obsidian vault updates, and external repo tracks live outside this document.

---

## 1. Repo Guardrails & Quality Gates

- **Stack:** Next.js 14 (App Router, static), React 18, TypeScript, Tailwind CSS 4 (`app/global.css`), shadcn/ui (`components/ui/`), MDX (`next-mdx-remote`), zod validation in `lib/content/index.ts` and `scripts/generate-content-index.mjs`.
- **Visual restraint:** Preserve existing typography (Newsreader + Geist + Noto Sans JP) and tokens. No site-wide redesign, no dark mode, no third-party animation libraries.
- **Routing & URLs:** Always generate post/project links via `getPostHref` / `getWritingHref` (`lib/content/project-href.ts`), never hand-built paths. Use `@/` imports.
- **Content source of truth:** Vault notes in `~/projects/Notes` feed `app/writings/posts{,-ja}/` via `post-pipeline`. For Step 0 retirements, remove MDX + exclusive assets in `nextjs-hp` and add 301s in `next.config.js` per `docs/publish.md`.
- **Git & worktrees (`CLAUDE.md`):**
  - One branch per phase/worktree. Never run two agents editing shared layout files in the same worktree.
  - `main` is protected: push branch -> `gh pr create --base main` -> `gh pr merge --squash --delete-branch`.
- **Quality gate (required before every PR):**
  ```bash
  npm run lint && npm run typecheck && npm run build
  ```
  (Plus `npm run test:smoke` once added in Step 1B.)

---

## 2. Human Inputs & Start-Now Matrix

Start **Step 0** and **Step 1** immediately; only the items marked **Needs input/asset** below block specific sub-tasks.

| Key | Needed For | Default / Action if Unsupplied |
|---|---|---|
| `DEN_STAFF_COUNT` (`~80` vs. `~100`) | Step 1A task 4 | Ask Jesse before finalizing copy across `/`, `/ja`, `/about`, `/ja/about`. |
| `STROBE_RETAIN_3` | Step 0 task 1 | Default: keep 3 RAG/eval notes untagged from `project: Strobe` (listed in Step 0). |
| Flagship images (`public/images/projects/<slug>/`) | Step 2A task 4 | Build components & schema first; wire real images once supplied. |
| AuStride loops & `/proto/` URL | Step 3 task 3 | Build `<MutedLoopVideo />` & `<ClickToLoadFigma />` first; wire assets once supplied. |
| Interactive widget specs | Step 4A | Implement default token math/states from Step 4A spec; refine on review. |
| Newsletter provider + env vars | Step 5A task 1 | Keep existing `BUTTONDOWN_USERNAME` pattern in `app/api/newsletter/subscribe/route.ts` unless overridden. |

---

## 3. Step-by-Step Implementation Spec

### Step 0 — Content Pruning, 301 Redirects & Tag Cleanup
- **Branch:** `chore/step0-content-pruning-and-redirects`
- **Mode:** Review-Driven (produce implementation plan artifact before editing)
- **Tasks:**
  - [x] `git rm` EN (`app/writings/posts/`) + JA (`app/writings/posts-ja/`) MDX files and exclusive `public/<slug>/` assets for 21 retired posts:
    - **Interlixir (1):** `my-lambda-couldnt-reach-the-cache-so-i-moved-the-api-into-a-container`
    - **Strobe AWS/Cognito (8):** `strobe-assistant-extending-strobe-with-an-ai-agent`, `migrating-a-traditional-monolithic-backend-to-a-cloud-native-serverless-microservices-architecture`, `strobe-assistant-part-1-aws-target-groups-and-application-load-balancer-alb`, `strobe-assistant-part-2-how-aws-ecs-glues-tasks-albs-target-groups-etc-together`, `strobe-assistant-part-3-acp-mcp-pipeline`, `four-things-called-username-an-email-vs-username-login-bug-in-amazon-cognito`, `sign-in-once-verify-anywhere-how-cognito-tokens-work`, `own-the-buffer-18-dead-lettered-photos`
    - **ML Lab 101 (8):** `ml-lab/cnn-kernels-and-convolution`, `ml-lab/cnn-receptive-fields`, `ml-lab/regularisation`, `ml-lab/understanding-the-roc-curve`, `ml-lab/autoencoders-from-the-inside-out`, `ml-lab/from-points-to-clouds-how-vaes-learn-to-generate`, `ml-lab/ask-match-blend-the-simple-idea-behind-transformer-attention`, `ml-lab/from-keeping-up-to-enjoying-it-how-ai-changed-the-way-i-study-machine-learning`
    - **Superseded / low-signal (4):** `ai-and-design/lost-in-translation-lost-in-context-my-first-try-at-google-stitch`, `ai-and-design/show-dont-tell-getting-claude-to-write-the-prompt-recraft-needed`, `ai-and-design/ai-productivity-gains-not-evenly-shared`, `ai-agent/llms-cant-run-code-how-tool-calling-actually-works`
  - [x] For the 3 retained RAG/eval notes (`measuring-retrieval-honestly-with-n-25`, `when-the-rag-corpus-is-user-generated`, `making-a-small-model-use-tools-and-the-15-second-url`), remove `project: Strobe` from EN+JA frontmatter and add 301s from `/projects/strobe/<slug>` and `/ja/projects/strobe/<slug>` to `/posts/<slug>` and `/ja/posts/<slug>`.
  - [x] Add 301 redirects in `next.config.js` for all retired slugs (EN, JA, series paths, `/projects/interlixir/*`, `/projects/strobe/*`) -> `/posts` or `/ja/posts`, and redirect `lost-in-translation-lost-in-context-my-first-try-at-google-stitch` -> `/posts/ai-and-design/one-spec-two-tools-claude-design-vs-google-stitch-on-a-real-project`.
  - [x] Audit remaining `app/writings/` files for broken cross-links to retired slugs; prune 0-post tags from `app/data/tags.json`.
  - [x] Update `highlights.projects` in `lib/content/profile.ts` to remove `Strobe`.
- **Verification:** Green `npm run lint && npm run typecheck && npm run build` (including `scripts/check-post-urls.mjs`); diff summary of removed files, redirects, and pruned tags.

---

### Step 1 — Triage, Live Crash Fixes & Route Smoke Tests
- **Branch:** `fix/step1-triage-and-i18n-parity` (branched from `main` after Step 0 merges)
- **Mode:** Review-Driven (1A), Agent-Assisted (1B)
- **Tasks (1A — Defects & i18n parity):**
  - [x] Start dev server and reproduce client-side exceptions on `/projects/austride` and `/ja/projects/ai-sec`; capture console stack traces and patch project/post routes defensively so missing optional metadata/locale fields never crash.
  - [x] Fix `/ja/projects` and `/projects` filter counts so "All / すべて" and category counts compute dynamically from the rendered dataset; fix single-post project card vs. badge URL mismatches (`Redactionist`, `UIUX`) to use `getPostHref`.
  - [x] Hide `count === 0` tag pills on series pages (`/posts/ai-and-design`, `/posts/ml-lab`, `/posts/ai-agent`, `/posts/design-in-git`, and shared tag-filter component).
  - [x] Replace stale "cryptography" copy in `/posts` subtitle with `"AI interaction design, Design in Git, human-in-the-loop systems, and AI evaluation notes"` (and matching JA copy in `lib/i18n/dictionaries.ts`).
  - [x] Standardize DEN Inc. staff count across `/`, `/ja`, `/about`, and `/ja/about` using confirmed `DEN_STAFF_COUNT`.
- **Tasks (1B — Automated smoke tests):**
  - [ ] Add `tests/routes-smoke.spec.ts` (Playwright or existing test runner) discovering all active EN & JA `/projects/*` and `/posts/*` routes, asserting HTTP 200, zero uncaught console/hydration errors, zero `0`-count filter pills, accurate "All / すべて" count, and EN/JA flagship parity.
  - [ ] Add `npm run test:smoke` to `package.json` and verify green run.
- **Verification:** Zero console/hydration errors; 1440px + 390px screenshots of fixed routes; category-filter recording on `/projects` and `/ja/projects`; green `test:smoke` + build.

---

### Step 2 — Master Case Study Components & Two-Tier `/projects` IA
Run in **2 parallel Git worktrees** (Agent-Assisted mode):

#### Worktree 2A: `feat/step2-master-case-studies`
- [ ] Extend frontmatter schema (backward-compatible in `lib/content/index.ts` and `scripts/generate-content-index.mjs`):
  - `tier?: 'flagship' | 'lab'`
  - `heroImage?: string`, `heroAlt?: string`
  - `role?: string`, `timeline?: string`, `context?: string`
  - `metricPills?: string[]` (max 3)
  - `aiDisclosure?: string`, `liveDemoUrl?: string`, `deepDiveSlugs?: string[]`
- [ ] Build 3 components in `components/projects/` matching existing tokens:
  - `CaseStudyHeader`: above-the-fold snapshot (Title, Thesis, Role/Timeline/Context grid, Metric Pills, optional Live Demo button, 1-line AI disclosure, 16:10 Hero `next/image`).
  - `DecisionBlock`: Decision Title, Situation, Options Rejected, Rationale, Consequence, optional annotated visual / before-after slot.
  - `CollapsibleDeepDive`: accessible accordion at the bottom of `/projects/[slug]` for `deepDiveSlugs`.
- [ ] Upgrade Home (`/` & `/ja`) Selected Projects and `/projects` flagship cards with 16:10 `next/image` thumbnails (`sizes` + aspect-ratio lock, zero CLS) and up to 3 metric pills.
- [ ] Unify EN and JA Home Selected Projects in `lib/content/profile.ts`: `ManualProof`, `FuelDelivery`, `WAmazing` (`UIUX`), `LingoBun` (extensible to `DEN`).
- [ ] Wire flagship content & images from `public/images/projects/` when supplied.

#### Worktree 2B: `feat/step2-projects-two-tier-ia`
- [ ] Refactor `/projects` and `/ja/projects` into 2 visual tiers:
  - **Tier 1 — Selected Work (`選出したプロジェクト`):** Large visual cards (16:10 thumbnail + metric pills) for `tier: 'flagship'` (`ManualProof`, `FuelDelivery`, `WAmazing`, `LingoBun`, future `DEN`).
  - **Tier 2 — Research, Systems & Labs (`リサーチ・システム・ラボ`):** Compact cards with scope badges for `tier: 'lab'` (`Design System Benchmarks`, `Redactionist`, `AI+Sec`, `AuStride`). Exclude retired projects (`Interlixir`, `Strobe`).
- [ ] Keep dynamic category/track filtering accurate across both tiers with zero `0`-count pills.
- **Verification (2A & 2B):** 1440px, 768px, 390px EN+JA screenshots; zero CLS or broken images; green `test:smoke` + build.

---

### Step 3 — Performant Media Components & Tier 2 `/projects/austride`
- **Branch:** `feat/step3-austride-and-media-embeds`
- **Mode:** Agent-Assisted
- **Tasks:**
  - [ ] Build `MutedLoopVideo` (`components/posts/` or `components/projects/`): MP4 + WebM sources, static `poster`, `muted`, `loop`, `playsInline`, `IntersectionObserver` lazy play/pause, `prefers-reduced-motion: reduce` fallback (static poster + explicit Play/Pause button), subtle caption.
  - [ ] Build `ClickToLoadFigma`: renders static `figma-preview.webp` + "Launch interactive Figma prototype" overlay; injects direct Figma `/proto/` `<iframe>` only on click (zero initial iframe payload).
  - [ ] Assemble `/projects/austride` and `/ja/projects/austride` in Tier 2 (`tier: 'lab'`, badge `UX Research & Prototype · QUT HCD (2025)`), wiring 3 `MutedLoopVideo` clips beside the 3 usability-test `DecisionBlock`s (Routes, Plan->Trips, In-app Community). Do not embed `AuStride_final.mp4` by default.
  - [ ] Ensure `/posts/austride-overview` redirects cleanly to `/projects/austride` without loops.
- **Verification:** Browser recording of scroll-triggered muted loops + click-to-load `/proto/` iframe; 1440px + 390px screenshots; Lighthouse check confirming no initial iframe load.

---

### Step 4 — Interactive Craft Widgets, Epistemic `/posts` IA & `/now` + `/kits`
Run in **2 parallel Git worktrees** (Agent-Assisted mode):

#### Worktree 4A: `feat/step4-interactive-widgets`
- [ ] Build `AiFuelGaugeDemo` (embed in `how-many-prompts-have-i-got-left-designing-a-fuel-gauge-for-ai`, EN & JA):
  - 3 task presets: Quick Q&A (~1.5K tokens/task), Code Refactor (~18K), Deep Research (~65K).
  - Remaining budget slider (0%–100%), toggle between "Raw Token %" and "Task-Based Fuel Gauge" (remaining tasks per mode), visual fill, low-fuel warning state below 20%.
  - Keyboard-accessible, touch-friendly, respects `prefers-reduced-motion`, zero heavy animation deps.
- [ ] Build `ValidationLatencyToggle` (embed in `/projects/lingobun`, EN & JA):
  - Mode A ("Before: Blocking Validation"): submit button locks with spinner for simulated 2.8s LLM latency.
  - Mode B ("After: Non-Blocking Optimistic Flow"): card appears in <100ms with "Validating..." badge while user queues next word, resolving to "Verified" / inline correction at 2.8s.
  - Live elapsed-time counter showing blocked vs. unblocked time.

#### Worktree 4B: `feat/step4-taxonomy-now-availability`
- [ ] Add optional `epistemicType?: 'essay' | 'case-study' | 'lab-note'` and `featuredStartHere?: boolean` to post frontmatter schema.
- [ ] Upgrade `/posts` and `/ja/posts` with top-level epistemic tabs (**Start Here**, **Essays & AI UX**, **Case Studies**, **Study & Lab Notes**, **All**) + curated 8-post **Start Here** rail:
  1. `how-many-prompts-have-i-got-left-designing-a-fuel-gauge-for-ai`
  2. `i-was-reinventing-git-in-figma`
  3. `design-in-git-part-2-a-design-system-repo-even-claude-cant-break`
  4. `designing-infrastructure-not-assets`
  5. `ai-design-guidelines`
  6. `recall-was-100-and-meant-nothing`
  7. `silence-means-healthy`
  8. `from-requirements-to-assumptions`
- [ ] Create `/now` and `/ja/now` (reverse-chronological dated log, linked from nav/footer).
- [ ] Scaffold `/kits` and `/ja/kits` (cards ready for `design-in-git-starter`, `Redactionist`, optional `agent-loop`).
- [ ] Add subtle persistent Availability Pill + One-Click Email Copy (`Tokyo · Early 2027` + accessible "Copied!" state, localized in JA).
- [ ] Update `/about` and `/ja/about` with portrait image slot and Brisbane-to-Tokyo note.
- **Verification (4A & 4B):** Interactive browser recordings (1440px + 390px) for both widgets, tab switching, and email copy; bundle-size check; green `test:smoke` + build.

---

### Step 5 — Lead-Magnet Opt-In, Dynamic CJK `og:image`, SEO/LLMO & Release Skill
- **Branch:** `feat/step5-lead-magnet-and-seo`
- **Mode:** Agent-Assisted
- **Tasks (5A — Opt-in, OG & SEO):**
  - [ ] Replace bare footer newsletter box with `LeadMagnetCard`: preview image (`public/images/kits/design-in-git-preview.webp`), value prop for the free Design-in-Git Field Guide + starter repo, email input, accessible error/success states, and hidden honeypot field.
  - [ ] Harden `/api/newsletter/subscribe` (or `/api/subscribe`) with server-side validation, honeypot rejection, and rate limiting.
  - [ ] Populate `/kits` and `/ja/kits` with full cards for `design-in-git-starter` and `Redactionist` (including 30s `MutedLoopVideo` demo + GitHub links).
  - [ ] Implement/verify dynamic 1200x630 `og:image` (`next/og` `ImageResponse`) for all EN & JA posts and projects with verified CJK font subsetting (no tofu boxes).
  - [ ] Audit & enforce self-referencing `rel="canonical"`, bidirectional `hreflang` (`en`, `ja`, `x-default`), and JSON-LD (`Person` on `/` & `/about`, `Article`/`TechArticle` on `/posts/*`, `SoftwareSourceCode`/`CreativeWork` on `/projects/*` & `/kits`).
- **Tasks (5B — Project-scoped Antigravity Skill):**
  - [ ] Create `.agent/skills/verify-portfolio-release/SKILL.md` automating: `lint` + `typecheck` + `test:smoke`, zero console/hydration errors, zero `0`-count pills, EN/JA flagship + canonical/`hreflang`/JSON-LD parity, HTTP 200 dynamic `og:image` check on changed slugs, and 1440px + 390px screenshot artifacts.
  - [ ] Run a dry-run test artifact on one EN/JA project pair.
- **Verification:** Rendered EN + JA OG PNG samples; network trace showing honeypot rejection + valid subscribe; JSON-LD + `hreflang` check; dry-run Skill artifact; green `test:smoke` + build.
