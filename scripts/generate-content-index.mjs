import fs from "node:fs";
import path from "node:path";
import { siteToday } from "./site-date.mjs";

const CWD = process.cwd();
const OUTPUT_PATH = path.join(CWD, "app", "data", "content-index.json");
// Series display titles, keyed by folder slug then lang (see getSeriesTitle
// in lib/content/index.ts).
const SERIES_TITLES = JSON.parse(
  fs.readFileSync(path.join(CWD, "app", "data", "series.json"), "utf-8")
);

// Retired post slugs and project IDs (also read by next.config.js and the
// publishing pipeline): a post with either fails the build.
const RETIRED_DATA = JSON.parse(
  fs.readFileSync(path.join(CWD, "app", "data", "retired.json"), "utf-8")
);
const RETIRED = {
  posts: new Set(RETIRED_DATA.posts),
  projects: new Set(RETIRED_DATA.projects),
};

const CONTENT = {
  writings: {
    kind: "writing",
    requireTags: true,
    baseDirsByLang: {
      en: path.join(CWD, "app", "writings", "posts"),
      // Japanese translations live in a mirrored tree, keyed by the same
      // slug — e.g. app/writings/posts-ja/foo.mdx translates posts/foo.mdx.
      ja: path.join(CWD, "app", "writings", "posts-ja"),
    },
  },
};

function isDirectory(absPath) {
  return fs.existsSync(absPath) && fs.statSync(absPath).isDirectory();
}

function isFile(absPath) {
  return fs.existsSync(absPath) && fs.statSync(absPath).isFile();
}

function scanMdxFilesRecursive(absDirPath) {
  if (!isDirectory(absDirPath)) return [];

  const results = [];
  const entries = fs.readdirSync(absDirPath, { withFileTypes: true });

  for (const entry of entries) {
    const abs = path.join(absDirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...scanMdxFilesRecursive(abs));
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".mdx")) {
      results.push(abs);
    }
  }

  return results;
}

function parseFrontmatter(fileContent, absFilePath) {
  const frontmatterRegex = /^---\s*[\r\n]+([\s\S]*?)[\r\n]+---\s*[\r\n]*/;
  const match = frontmatterRegex.exec(fileContent);
  if (!match) {
    throw new Error(
      `Missing frontmatter (--- ... ---) in ${path.relative(CWD, absFilePath)}`
    );
  }

  const block = match[1];
  const lines = block
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const meta = {};
  for (const line of lines) {
    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;

    const key = line.slice(0, colonIndex).trim();
    let value = line.slice(colonIndex + 1).trim();

    if (key === "tags" || value.startsWith("[")) {
      const bracketMatch = value.match(/\[.*\]/);
      if (!bracketMatch) {
        throw new Error(
          `Invalid format for "${key}" in ${path.relative(CWD, absFilePath)}: ${value}`
        );
      }
      meta[key] = JSON.parse(bracketMatch[0]);
      continue;
    }

    if (value === "true") {
      meta[key] = true;
      continue;
    }
    if (value === "false") {
      meta[key] = false;
      continue;
    }

    if (/^-?\d+$/.test(value)) {
      meta[key] = Number(value);
      continue;
    }

    value = value.replace(/^['\"](.*)['\"]$/, "$1");
    meta[key] = value;
  }

  return meta;
}

function inferSeriesFromPath(absFilePath, baseDir) {
  const rel = path.relative(baseDir, absFilePath);
  const parts = rel.split(path.sep).filter(Boolean);
  if (parts.length <= 1) return undefined;
  return parts[0];
}

function titleCaseFromSlug(value) {
  return String(value)
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

function assertString(value, field, absFilePath) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(
      `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: ${field} must be a non-empty string`
    );
  }
}

function assertDateString(value, field, absFilePath) {
  assertString(value, field, absFilePath);
  if (Number.isNaN(Date.parse(value))) {
    throw new Error(
      `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: ${field} must be a valid date string`
    );
  }
}

function assertTags(value, absFilePath, requireTags) {
  if (value == null) {
    if (requireTags) {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: tags is required`
      );
    }
    return [];
  }

  if (!Array.isArray(value) || value.some((t) => typeof t !== "string" || t.length === 0)) {
    throw new Error(
      `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: tags must be an array of non-empty strings`
    );
  }

  for (const tag of value) {
    if (!/^[a-z0-9-_]+$/i.test(tag)) {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: invalid tag "${tag}" (use only letters, numbers, hyphen, underscore)`
      );
    }
  }

  return value;
}

const PROJECT_TIERS = ["flagship", "lab"];

const WORK_TRACKS = [
  "transformation",
  "ai-engineering",
  "product-design",
  "design-systems",
  "security",
  "research",
];

function assertOptionalBoolean(value, field, absFilePath) {
  if (value != null && typeof value !== "boolean") {
    throw new Error(
      `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: ${field} must be a boolean`
    );
  }
}

function assertOptionalEnum(value, field, allowed, absFilePath) {
  if (value != null && !allowed.includes(value)) {
    throw new Error(
      `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: ${field} must be one of ${allowed.join(", ")}`
    );
  }
}

function assertOptionalStringArray(value, field, absFilePath) {
  if (value == null) return;
  if (!Array.isArray(value) || value.some((v) => typeof v !== "string" || v.length === 0)) {
    throw new Error(
      `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: ${field} must be an array of non-empty strings`
    );
  }
}

// A post dated after today (in the site's time zone) is staged: its MDX is on main, but until its day the site
// serves it as a "coming soon" placeholder, so it stays off listings, search, the sitemap and RSS, and its own URL
// shows only when it's due. The daily scheduled-publish workflow rebuilds the site on that day (see docs/publish.md).
const TODAY = siteToday();

function scheduledBody(publishedAt, lang) {
  const date = new Date(`${publishedAt}T00:00:00Z`);
  if (lang === "ja") {
    const d = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long", timeZone: "UTC" }).format(date);
    return `この記事は${d}に公開予定です。\n`;
  }
  const d = new Intl.DateTimeFormat("en-AU", { dateStyle: "long", timeZone: "UTC" }).format(date);
  return `This post will be published on ${d}.\n`;
}

function applySchedule(entry, lang) {
  const { metadata } = entry;
  if (metadata.placeholder || metadata.draft || metadata.archived || metadata.publishedAt <= TODAY) return entry;
  return {
    ...entry,
    metadata: { ...metadata, placeholder: true, scheduled: true },
    content: scheduledBody(metadata.publishedAt, lang),
  };
}

function buildIndexSectionForLang(sectionKey, config, lang, baseDir) {
  if (!isDirectory(baseDir)) {
    return [];
  }

  const files = scanMdxFilesRecursive(baseDir);
  const seenSlugs = new Map();

  return files.map((absFilePath) => {
    const slug = path.basename(absFilePath, ".mdx");
    if (seenSlugs.has(slug)) {
      throw new Error(
        `Duplicate slug "${slug}" for ${config.kind} (${lang}): ${path.relative(CWD, absFilePath)}`
      );
    }
    seenSlugs.set(slug, absFilePath);
    if (RETIRED.posts.has(slug)) {
      throw new Error(
        `Retired post ${path.relative(CWD, absFilePath)}: "${slug}" is listed in app/data/retired.json and redirected in next.config.js. Delete the file, or, to bring the post back on purpose, remove it from both first.`
      );
    }

    const raw = fs.readFileSync(absFilePath, "utf-8");
    const meta = parseFrontmatter(raw, absFilePath);
    const content = raw.replace(/^---\s*[\r\n]+([\s\S]*?)[\r\n]+---\s*[\r\n]*/, "");

    assertString(meta.title, "title", absFilePath);
    assertDateString(meta.publishedAt, "publishedAt", absFilePath);
    if (meta.updatedAt != null) {
      assertDateString(meta.updatedAt, "updatedAt", absFilePath);
    }
    assertString(meta.summary, "summary", absFilePath);

    const tags = assertTags(meta.tags, absFilePath, config.requireTags);

    const inferredSeries =
      config.kind === "writing" ? inferSeriesFromPath(absFilePath, baseDir) : undefined;

    const inferredCollection = inferSeriesFromPath(absFilePath, baseDir);

    let series = typeof meta.series === "string" ? meta.series : inferredSeries;

    const seriesTitle = typeof meta.seriesTitle === "string" ? meta.seriesTitle : undefined;
    const seriesOrder = Number.isInteger(meta.seriesOrder) && meta.seriesOrder >= 0 ? meta.seriesOrder : undefined;

    const partOf = typeof meta.partOf === "string" ? meta.partOf : undefined;
    const partOfTitle = typeof meta.partOfTitle === "string" ? meta.partOfTitle : undefined;
    const partNumber = Number.isInteger(meta.partNumber) && meta.partNumber > 0 ? meta.partNumber : undefined;

    const tagsWithSeries = series && !tags.includes(series) ? [...tags, series] : tags;

    if (meta.shouldBreakWord != null && typeof meta.shouldBreakWord !== "boolean") {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: shouldBreakWord must be a boolean`
      );
    }

    if (meta.archived != null && typeof meta.archived !== "boolean") {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: archived must be a boolean`
      );
    }

    assertOptionalBoolean(meta.draft, "draft", absFilePath);
    assertOptionalBoolean(meta.placeholder, "placeholder", absFilePath);
    assertOptionalBoolean(meta.lead, "lead", absFilePath);
    assertOptionalEnum(meta.track, "track", WORK_TRACKS, absFilePath);
    assertOptionalEnum(meta.tier, "tier", PROJECT_TIERS, absFilePath);
    assertOptionalStringArray(meta.stack, "stack", absFilePath);
    assertOptionalStringArray(meta.metricPills, "metricPills", absFilePath);
    if (Array.isArray(meta.metricPills) && meta.metricPills.length > 3) {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: metricPills must have at most 3 items`
      );
    }
    assertOptionalStringArray(meta.deepDiveSlugs, "deepDiveSlugs", absFilePath);
    if (meta.project != null && !(typeof meta.project === "string" && /^\S{1,12}$/.test(meta.project))) {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: project must be one word of at most 12 characters`
      );
    }
    if (typeof meta.project === "string" && RETIRED.projects.has(meta.project)) {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: project "${meta.project}" is retired (app/data/retired.json). Remove \`project\` to make it a standalone post, or pick a live project.`
      );
    }
    if (meta.project != null && series) {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: a post can't be in both a series ("${series}", set by its folder or \`series\`) and a project ("${meta.project}"). Move a project post to the root of the posts folder.`
      );
    }
    assertOptionalBoolean(meta.confidential, "confidential", absFilePath);
    for (const field of [
      "result",
      "role",
      "client",
      "industry",
      "duration",
      "heroImage",
      "heroAlt",
      "timeline",
      "context",
      "aiDisclosure",
      "liveDemoUrl",
    ]) {
      if (meta[field] != null) assertString(meta[field], field, absFilePath);
    }
    if (
      typeof meta.liveDemoUrl === "string" &&
      !(meta.liveDemoUrl.startsWith("/") || /^https?:\/\//i.test(meta.liveDemoUrl))
    ) {
      throw new Error(
        `Invalid frontmatter in ${path.relative(CWD, absFilePath)}: liveDemoUrl must be a relative path starting with / or an http(s) URL`
      );
    }

    return applySchedule({
      slug,
      filePath: path.relative(CWD, absFilePath),
      collection: inferredCollection,
      metadata: {
        title: meta.title,
        publishedAt: meta.publishedAt,
        updatedAt: typeof meta.updatedAt === "string" ? meta.updatedAt : undefined,
        summary: meta.summary,
        image: typeof meta.image === "string" ? meta.image : undefined,
        archived: typeof meta.archived === "boolean" ? meta.archived : undefined,
        tags: tagsWithSeries,
        shouldBreakWord: typeof meta.shouldBreakWord === "boolean" ? meta.shouldBreakWord : undefined,
        series,
        seriesTitle: series
          ? seriesTitle || SERIES_TITLES[series]?.[lang] || SERIES_TITLES[series]?.en || titleCaseFromSlug(series)
          : undefined,
        seriesOrder: series ? seriesOrder : undefined,
        partOf,
        partOfTitle,
        partNumber,
        lang,
        lead: typeof meta.lead === "boolean" ? meta.lead : undefined,
        track: typeof meta.track === "string" ? meta.track : undefined,
        tier: typeof meta.tier === "string" ? meta.tier : undefined,
        draft: typeof meta.draft === "boolean" ? meta.draft : undefined,
        placeholder: typeof meta.placeholder === "boolean" ? meta.placeholder : undefined,
        project: typeof meta.project === "string" ? meta.project : undefined,
        heroImage: typeof meta.heroImage === "string" ? meta.heroImage : undefined,
        heroAlt: typeof meta.heroAlt === "string" ? meta.heroAlt : undefined,
        result: typeof meta.result === "string" ? meta.result : undefined,
        role: typeof meta.role === "string" ? meta.role : undefined,
        timeline: typeof meta.timeline === "string" ? meta.timeline : undefined,
        context: typeof meta.context === "string" ? meta.context : undefined,
        metricPills: Array.isArray(meta.metricPills) ? meta.metricPills : undefined,
        aiDisclosure: typeof meta.aiDisclosure === "string" ? meta.aiDisclosure : undefined,
        liveDemoUrl: typeof meta.liveDemoUrl === "string" ? meta.liveDemoUrl : undefined,
        deepDiveSlugs: Array.isArray(meta.deepDiveSlugs) ? meta.deepDiveSlugs : undefined,
        client: typeof meta.client === "string" ? meta.client : undefined,
        industry: typeof meta.industry === "string" ? meta.industry : undefined,
        duration: typeof meta.duration === "string" ? meta.duration : undefined,
        stack: Array.isArray(meta.stack) ? meta.stack : undefined,
        confidential: typeof meta.confidential === "boolean" ? meta.confidential : undefined,
      },
      content,
    }, lang);
  });
}

function buildIndexSection(sectionKey, config) {
  return Object.entries(config.baseDirsByLang).flatMap(([lang, baseDir]) =>
    buildIndexSectionForLang(sectionKey, config, lang, baseDir)
  );
}

function main() {
  const index = {
    version: 1,
    generatedAt: new Date().toISOString(),
    // The site's day at build time: posts dated up to this day are live in this build.
    siteDate: TODAY,
    writings: buildIndexSection("writings", CONTENT.writings),
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(index, null, 2) + "\n", "utf-8");

  console.log(
    `Generated content index at ${path.relative(CWD, OUTPUT_PATH)} (writings=${index.writings.length}, scheduled=${index.writings.filter((w) => w.metadata.scheduled).length}, siteDate=${TODAY})`
  );
}

try {
  main();
} catch (error) {
  console.error(String(error?.stack || error));
  process.exitCode = 1;
}
