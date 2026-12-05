"use client"

import clsx from "clsx"
import Image from "next/image"
import { Files } from "lucide-react"
import { TrackedLink } from "@/components/layout/tracked-link"
import { ProjectBadge } from "@/components/projects/project-badge"
import { Badge } from "@/components/ui/badge"
import type { TContentMeta } from "@/lib/content"
import { getPostHref } from "@/lib/content/project-href"
import type { Lang } from "@/lib/i18n/config"

const articleCountLabel: Record<Lang, (n: number) => string> = {
  en: (n) => `${n} articles`,
  ja: (n) => `記事${n}件`,
}

export function WorkCard({
  work,
  lang = "en",
  href: hrefOverride,
  articleCount,
  className,
  wrapperProps,
}: {
  work: TContentMeta
  lang?: Lang
  // Set when the card stands for a whole project (see ProjectCard): links to
  // the project page and shows how many posts it covers.
  href?: string
  articleCount?: number
  className?: string
  wrapperProps?: React.HTMLAttributes<HTMLDivElement> & {
    [key: `data-${string}`]: string | undefined
  }
}) {
  const {
    title = "",
    summary = "",
    result,
    industry,
    context,
    publishedAt,
    stack,
    project,
    heroImage,
    heroAlt,
    metricPills,
  } = work.metadata ?? {}
  // getPostHref is getWritingHref's pure core: lib/content reads the fs, so
  // this client component can't import that one.
  const href = hrefOverride ?? getPostHref({ slug: work.slug, ...work.metadata }, lang)
  const showArticleCount = !!articleCount && articleCount > 1
  const parsedYear = publishedAt ? new Date(publishedAt).getFullYear() : Number.NaN
  const year = Number.isNaN(parsedYear) ? "" : String(parsedYear)
  const eyebrow = [context ?? industry, year].filter(Boolean).join(" · ")
  const resultLine = result || summary
  const pills = (metricPills ?? []).slice(0, 3)

  return (
    <div
      {...wrapperProps}
      className={clsx(
        "relative col-span-12 md:col-span-6 h-full flex flex-col bg-[var(--surface-card)] transition-[box-shadow,border-color,transform] duration-200 ease-[var(--ease-out)] shadow-xs hover:shadow-lg hover:-translate-y-0.5 border border-[var(--border-subtle)] hover:border-[var(--border-default)] rounded-lg group",
        className,
        wrapperProps?.className
      )}
    >
      {project && (
        <ProjectBadge
          project={project}
          href={href}
          className="absolute top-3 -right-1 z-10 shadow-sm"
        />
      )}
      <TrackedLink
        href={href}
        className="flex flex-1 flex-col"
        eventName="work_card_click"
        eventParams={{ slug: work.slug, title }}
      >
        {heroImage && (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-[7px] border-b border-[var(--border-subtle)] bg-[var(--surface-sunken)]">
            <Image
              src={heroImage}
              alt={heroAlt || title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1120px) 50vw, 520px"
              className="object-cover transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col justify-between p-6">
          <div className={clsx({ "pr-20": project && !heroImage })}>
            <span className="eyebrow">{eyebrow}</span>
            <h3 className="mt-2 mb-2 text-lg font-semibold leading-normal text-[var(--text-strong)] transition-colors group-hover:text-[var(--accent-text)]">
              {title}
            </h3>
            <p className="mb-4 text-base leading-6 text-[var(--text-strong)]">
              {resultLine}
            </p>
            {pills.length > 0 && (
              <div className="mb-4 flex flex-wrap items-center gap-1.5">
                {pills.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-text)]"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            )}
          </div>
          {stack?.length || showArticleCount ? (
            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {stack?.slice(0, 4).map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
              {showArticleCount && (
                <Badge tone="accent" className="ml-auto shrink-0 whitespace-nowrap">
                  <Files aria-hidden className="size-3.5" />
                  {articleCountLabel[lang](articleCount)}
                </Badge>
              )}
            </div>
          ) : null}
        </div>
      </TrackedLink>
    </div>
  )
}
