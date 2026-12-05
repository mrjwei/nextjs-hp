import fs from "node:fs"
import path from "node:path"
import { test, expect, type Page } from "@playwright/test"
import { getPostHref, getProjectHref, getProjectSlug } from "@/lib/content/project-href"
import { highlights } from "@/lib/content/profile"
import type { Lang } from "@/lib/i18n/config"

type ContentIndexItem = {
  slug: string
  collection?: string
  metadata: {
    lang?: string
    draft?: boolean
    archived?: boolean
    placeholder?: boolean
    project?: string
    series?: string
  }
}

type ContentIndex = {
  writings?: ContentIndexItem[]
}

const CONTENT_INDEX_PATH = path.join(
  process.cwd(),
  "app",
  "data",
  "content-index.json"
)

const BILINGUAL_FLAGSHIPS = Array.from(
  new Set([
    "ManualProof",
    "FuelDelivery",
    "LingoBun",
    ...highlights.projects.filter((id) => id !== "UIUX"),
  ])
)

function loadActiveWritings(): Record<Lang, ContentIndexItem[]> {
  const raw = fs.readFileSync(CONTENT_INDEX_PATH, "utf-8")
  const index = JSON.parse(raw) as ContentIndex
  const byLang: Record<Lang, ContentIndexItem[]> = { en: [], ja: [] }

  for (const item of index.writings ?? []) {
    if (item.metadata.draft || item.metadata.archived) continue
    const lang: Lang = item.metadata.lang === "ja" ? "ja" : "en"
    byLang[lang].push(item)
  }

  return byLang
}

function discoverRoutes() {
  const byLang = loadActiveWritings()
  const coreRoutes = [
    "/",
    "/ja",
    "/about",
    "/ja/about",
    "/projects",
    "/ja/projects",
    "/posts",
    "/ja/posts",
    "/posts/series",
    "/ja/posts/series",
  ]

  const projectRoutes = new Set<string>()
  const postRoutes = new Set<string>()
  const seriesRoutes = new Set<string>()
  const projectIdsByLang: Record<Lang, Set<string>> = {
    en: new Set(),
    ja: new Set(),
  }

  for (const lang of ["en", "ja"] as const) {
    const prefix = lang === "ja" ? "/ja" : ""

    for (const item of byLang[lang]) {
      const series = item.metadata.series || item.collection
      if (item.metadata.project) {
        projectIdsByLang[lang].add(item.metadata.project)
        projectRoutes.add(getProjectHref(item.metadata.project, lang))
        projectRoutes.add(
          getPostHref(
            {
              slug: item.slug,
              project: item.metadata.project,
            },
            lang
          )
        )
      } else {
        if (series) {
          seriesRoutes.add(`${prefix}/posts/${series}`)
        }
        postRoutes.add(
          getPostHref(
            {
              slug: item.slug,
              series: series || undefined,
            },
            lang
          )
        )
      }
    }
  }

  return {
    coreRoutes,
    projectRoutes: Array.from(projectRoutes).sort(),
    postRoutes: Array.from(postRoutes).sort(),
    seriesRoutes: Array.from(seriesRoutes).sort(),
    projectIdsByLang,
  }
}

async function visitAndAssertHealthy(page: Page, route: string) {
  const pageErrors: string[] = []
  const consoleErrors: string[] = []

  await page.route("**/_vercel/**", (r) =>
    r.fulfill({ status: 200, contentType: "application/javascript", body: "" })
  )

  const onPageError = (err: Error) => {
    pageErrors.push(err.message)
  }
  const onConsole = (msg: { type: () => string; text: () => string }) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text())
    }
  }

  page.on("pageerror", onPageError)
  page.on("console", onConsole)

  try {
    const response = await page.goto(route, { waitUntil: "load" })
    expect(response, `No response for ${route}`).not.toBeNull()
    expect(response!.status(), `Expected HTTP 200 for ${route}`).toBe(200)

    expect(pageErrors, `Uncaught page errors on ${route}`).toEqual([])
    expect(consoleErrors, `Console/hydration errors on ${route}`).toEqual([])
  } finally {
    page.off("pageerror", onPageError)
    page.off("console", onConsole)
  }
}

const discovered = discoverRoutes()

test.describe("Active routes smoke check", () => {
  for (const route of discovered.coreRoutes) {
    test(`core ${route} returns 200 with zero errors`, async ({ page }) => {
      await visitAndAssertHealthy(page, route)
    })
  }

  for (const route of discovered.projectRoutes) {
    test(`project ${route} returns 200 with zero errors`, async ({ page }) => {
      await visitAndAssertHealthy(page, route)
    })
  }

  for (const route of [...discovered.seriesRoutes, ...discovered.postRoutes]) {
    test(`post ${route} returns 200 with zero errors`, async ({ page }) => {
      await visitAndAssertHealthy(page, route)
    })
  }
})

test.describe("Filter pills and counts", () => {
  for (const { route, allLabel } of [
    { route: "/projects", allLabel: "All" },
    { route: "/ja/projects", allLabel: "すべて" },
  ]) {
    test(`${route} has zero 0-count track pills and accurate All count`, async ({ page }) => {
      await visitAndAssertHealthy(page, route)

      const cardsCount = await page.locator("[data-work-track]").count()
      const filterGroup = page.locator('[role="group"]').first()
      await expect(filterGroup).toBeVisible()

      const buttons = filterGroup.locator("button")
      const buttonCount = await buttons.count()
      expect(buttonCount).toBeGreaterThan(1)

      const allButton = filterGroup.locator("button", { hasText: allLabel }).first()
      await expect(allButton).toBeVisible()
      const allCountText = await allButton.locator("span.font-mono").innerText()
      expect(Number(allCountText.trim())).toBe(cardsCount)

      for (let i = 0; i < buttonCount; i++) {
        const countText = await buttons.nth(i).locator("span.font-mono").innerText()
        expect(Number(countText.trim()), `Pill #${i} on ${route} has 0 count`).toBeGreaterThan(0)
      }

      // Verify clicking a track filter pill updates visible cards and All restores them
      const secondButton = buttons.nth(1)
      const secondCount = Number(
        (await secondButton.locator("span.font-mono").innerText()).trim()
      )
      await secondButton.click()
      const visibleCards = await page.locator("[data-work-track]:not(.hidden)").count()
      expect(visibleCards).toBe(secondCount)

      await allButton.click()
      const restoredCards = await page.locator("[data-work-track]:not(.hidden)").count()
      expect(restoredCards).toBe(cardsCount)

      // Card wrappers also carry data-project-tier, so target the sections only.
      await expect(page.locator('section[data-project-tier="flagship"]')).toBeVisible()
      await expect(page.locator('section[data-project-tier="lab"]')).toBeVisible()
    })
  }

  for (const { route, allLabel } of [
    { route: "/posts", allLabel: "All" },
    { route: "/ja/posts", allLabel: "すべて" },
    ...discovered.seriesRoutes.map((route) => ({
      route,
      allLabel: route.startsWith("/ja") ? "すべて" : "All",
    })),
  ]) {
    test(`${route} has zero 0-count tag pills and accurate All count`, async ({ page }) => {
      await visitAndAssertHealthy(page, route)

      const cardsCount = await page.locator("[data-writing-tags]").count()
      const allButtons = page.locator("button", { hasText: allLabel })
      const allButtonCount = await allButtons.count()
      expect(allButtonCount).toBeGreaterThan(0)

      for (let i = 0; i < allButtonCount; i++) {
        const countBadge = allButtons.nth(i).locator("span.font-mono")
        if ((await countBadge.count()) === 0) continue
        const text = (await countBadge.first().innerText()).trim()
        expect(Number(text), `All count mismatch on ${route}`).toBe(cardsCount)
      }

      // Check every visible/mounted tag filter pill count (desktop sidebar + mobile pills)
      const tagCounts = page.locator(
        'aside ul li label span.font-mono, div.flex.flex-wrap.gap-2 button span.font-mono'
      )
      const count = await tagCounts.count()
      for (let i = 0; i < count; i++) {
        const value = Number((await tagCounts.nth(i).innerText()).trim())
        expect(value, `Zero-count tag pill found on ${route}`).toBeGreaterThan(0)
      }
    })
  }
})

test.describe("EN/JA flagship parity", () => {
  test("bilingual flagship projects exist on both /projects and /ja/projects", async ({ page }) => {
    for (const id of BILINGUAL_FLAGSHIPS) {
      expect(
        discovered.projectIdsByLang.en.has(id),
        `Flagship "${id}" missing in EN content`
      ).toBe(true)
      expect(
        discovered.projectIdsByLang.ja.has(id),
        `Flagship "${id}" missing in JA content`
      ).toBe(true)
    }

    await visitAndAssertHealthy(page, "/projects")
    const enHtml = await page.content()
    await visitAndAssertHealthy(page, "/ja/projects")
    const jaHtml = await page.content()

    for (const id of BILINGUAL_FLAGSHIPS) {
      const slug = getProjectSlug(id)
      expect(enHtml, `EN /projects missing link to ${slug}`).toContain(`/projects/${slug}`)
      expect(jaHtml, `JA /ja/projects missing link to ${slug}`).toContain(`/ja/projects/${slug}`)
    }
  })
})
