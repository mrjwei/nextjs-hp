"use client"

import Image from "next/image"
import clsx from "clsx"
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
  variant = "default",
  thumbnail,
  thumbnailAlt,
  metricPills,
  scopeBadge,
  className,
  wrapperProps,
}: {
  work: TContentMeta
  lang?: Lang
  // Set when the card stands for a whole project (see ProjectCard): links to
  // the project page and shows how many posts it covers.
  href?: string
  articleCount?: number
  variant?: "default" | "flagship" | "lab"
  thumbnail?: string
  thumbnailAlt?: string
  metricPills?: string[]
  scopeBadge?: string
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
    heroImage: metadataHeroImage,
    heroAlt: metadataHeroAlt,
    metricPills: metadataMetricPills,
  } = work.metadata ?? {}
  // getPostHref is getWritingHref's pure core: lib/content reads the fs, so
  // this client component can't import that one.
  const href = hrefOverride ?? getPostHref({ slug: work.slug, ...work.metadata }, lang)
  const showArticleCount = !!articleCount && articleCount > 1
  const parsedYear = publishedAt ? new Date(publishedAt).getFullYear() : Number.NaN
  const year = Number.isNaN(parsedYear) ? "" : String(parsedYear)
  const eyebrow = [context ?? industry, year].filter(Boolean).join(" · ")
  const resultLine = result || summary
  const isFlagship = variant === "flagship"
  const isLab = variant === "lab"
  const imageSrc = thumbnail ?? metadataHeroImage
  const imageAlt = thumbnailAlt ?? metadataHeroAlt ?? title
  const pillsToShow =
    variant !== "lab"
      ? (metricPills?.length ? metricPills : metadataMetricPills ?? []).slice(0, 3)
      : []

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
        {(isFlagship || (variant === "default" && imageSrc)) && (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-lg border-b border-[var(--border-subtle)] bg-[var(--surface-sunken)]">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover object-top transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
              />
            ) : (
              <div className="flex h-full w-full items-end p-6">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  {project ?? title}
                </span>
              </div>
            )}
          </div>
        )}
        <div
          className={clsx(
            "flex flex-1 flex-col justify-between",
            isLab ? "p-5" : "p-6"
          )}
        >
          <div
            className={clsx({
              "pr-20": project && !isFlagship && !(variant === "default" && imageSrc),
            })}
          >
            <div className="flex flex-wrap items-center gap-2">
              {eyebrow && <span className="eyebrow">{eyebrow}</span>}
              {isLab && scopeBadge && (
                <Badge tone="neutral" className="px-2 py-0.5 text-[11px]">
                  {scopeBadge}
                </Badge>
              )}
            </div>
            <h3
              className={clsx(
                "mt-2 mb-2 font-semibold leading-normal text-[var(--text-strong)] transition-colors group-hover:text-[var(--accent-text)]",
                isFlagship ? "text-xl" : "text-lg"
              )}
            >
              {title}
            </h3>
            <p
              className={clsx(
                "text-[var(--text-strong)]",
                isLab ? "mb-3 text-sm leading-6 line-clamp-3" : "mb-4 text-base leading-6"
              )}
            >
              {resultLine}
            </p>
          </div>

          {pillsToShow.length > 0 || stack?.length || showArticleCount ? (
            <div className="flex flex-col gap-3 pt-1">
              {pillsToShow.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {pillsToShow.map((pill) => (
                    <span
                      key={pill}
                      className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-text)]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              )}
              {(stack?.length || showArticleCount) && (
                <div className="flex items-end justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {stack?.slice(0, isLab ? 3 : 4).map((item) => (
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
              )}
            </div>
          ) : null}
        </div>
      </TrackedLink>
    </div>
  )
}
