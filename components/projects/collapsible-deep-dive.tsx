"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { ArrowRight, ChevronDown } from "lucide-react"
import clsx from "clsx"
import { ComingSoonBadge } from "@/components/posts/coming-soon-badge"
import type { Lang } from "@/lib/i18n/config"

export type DeepDiveItem = {
  slug: string
  title: string
  summary: string
  href: string
  dateLabel?: string
  placeholder?: boolean
}

const copy: Record<
  Lang,
  {
    eyebrow: string
    heading: string
    count: (n: number) => string
    readDeepDive: string
  }
> = {
  en: {
    eyebrow: "Technical Deep Dives",
    heading: "Go deeper into the architecture and decisions",
    count: (n) => `${n} ${n === 1 ? "note" : "notes"}`,
    readDeepDive: "Read full note",
  },
  ja: {
    eyebrow: "詳細ノート・深掘り",
    heading: "設計判断と実装のディテールを読む",
    count: (n) => `${n}件`,
    readDeepDive: "詳細を読む",
  },
}

export function CollapsibleDeepDive({
  items,
  lang = "en",
  defaultOpen = false,
}: {
  items: DeepDiveItem[]
  lang?: Lang
  defaultOpen?: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const baseId = useId()
  const triggerId = `${baseId}-trigger`
  const panelId = `${baseId}-panel`

  if (!items || items.length === 0) return null

  const t = copy[lang] ?? copy.en

  return (
    <section
      aria-labelledby={triggerId}
      className="mt-12 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-sunken)]"
    >
      <h2 className="m-0">
        <button
          id={triggerId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 rounded-lg px-6 py-5 text-left transition-colors hover:bg-[var(--surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]"
        >
          <span className="min-w-0">
            <span className="eyebrow block">{t.eyebrow}</span>
            <span className="mt-1 block text-lg font-semibold tracking-tight text-[var(--text-strong)]">
              {t.heading}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-3">
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-muted)]">
              {t.count(items.length)}
            </span>
            <ChevronDown
              aria-hidden
              className={clsx(
                "size-5 text-[var(--text-muted)] transition-transform duration-200 ease-[var(--ease-out)]",
                isOpen && "rotate-180"
              )}
            />
          </span>
        </button>
      </h2>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        hidden={!isOpen}
        className="border-t border-[var(--border-subtle)] px-6 py-5"
      >
        <ul className="m-0 list-none space-y-3 p-0">
          {items.map((item) => (
            <li key={item.slug}>
              <Link
                href={item.href}
                className="group flex flex-col justify-between gap-3 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 transition-[border-color,box-shadow] duration-150 hover:border-[var(--border-default)] hover:shadow-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-[var(--text-strong)] transition-colors group-hover:text-[var(--accent-text)]">
                      {item.title}
                    </span>
                    {item.placeholder && <ComingSoonBadge lang={lang} />}
                  </div>
                  {item.summary && (
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">
                      {item.summary}
                    </p>
                  )}
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[var(--accent-text)] group-hover:underline">
                  {t.readDeepDive}
                  <ArrowRight aria-hidden className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
