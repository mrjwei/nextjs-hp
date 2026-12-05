import type { ReactNode } from "react"
import type { Lang } from "@/lib/i18n/config"

const copy: Record<
  Lang,
  {
    eyebrow: string
    situation: string
    optionsRejected: string
    rationale: string
    consequence: string
  }
> = {
  en: {
    eyebrow: "Design Decision",
    situation: "Situation",
    optionsRejected: "Options rejected",
    rationale: "Rationale",
    consequence: "Consequence",
  },
  ja: {
    eyebrow: "意思決定の記録",
    situation: "状況",
    optionsRejected: "却下した選択肢",
    rationale: "判断理由",
    consequence: "結果・影響",
  },
}

export type DecisionBlockProps = {
  title: string
  situation: ReactNode
  optionsRejected: ReactNode | string[]
  rationale: ReactNode
  consequence: ReactNode
  /** Optional annotated visual or before/after comparison slot. */
  visual?: ReactNode
  /** Alias for `visual` so MDX authors can pass media as JSX children. */
  children?: ReactNode
  caption?: string
  eyebrow?: string
  lang?: Lang
}

export function DecisionBlock({
  title,
  situation,
  optionsRejected,
  rationale,
  consequence,
  visual,
  children,
  caption,
  eyebrow,
  lang = "en",
}: DecisionBlockProps) {
  const t = copy[lang] ?? copy.en
  const mediaSlot = visual ?? children

  const rejectedContent = Array.isArray(optionsRejected) ? (
    <ul className="m-0 list-disc pl-5 space-y-1 text-sm leading-relaxed text-[var(--text-body)]">
      {optionsRejected.map((option) => (
        <li key={option}>{option}</li>
      ))}
    </ul>
  ) : (
    <div className="text-sm leading-relaxed text-[var(--text-body)]">
      {optionsRejected}
    </div>
  )

  return (
    <section
      aria-label={title}
      className="my-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-sunken)] p-6 md:p-8"
    >
      <div className="mb-5 border-b border-[var(--border-subtle)] pb-4">
        <span className="eyebrow">{eyebrow ?? t.eyebrow}</span>
        <h3 className="!mt-2 !mb-0 !border-0 !pt-0 text-xl font-semibold tracking-tight text-[var(--text-strong)]">
          {title}
        </h3>
      </div>

      <dl className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
          <dt className="eyebrow mb-2">{t.situation}</dt>
          <dd className="m-0 text-sm leading-relaxed text-[var(--text-body)]">
            {situation}
          </dd>
        </div>

        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
          <dt className="eyebrow mb-2">{t.optionsRejected}</dt>
          <dd className="m-0">{rejectedContent}</dd>
        </div>

        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
          <dt className="eyebrow mb-2">{t.rationale}</dt>
          <dd className="m-0 text-sm leading-relaxed text-[var(--text-body)]">
            {rationale}
          </dd>
        </div>

        <div className="rounded-md border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-4">
          <dt className="eyebrow mb-2 !text-[var(--accent-text)]">
            {t.consequence}
          </dt>
          <dd className="m-0 text-sm leading-relaxed text-[var(--text-strong)]">
            {consequence}
          </dd>
        </div>
      </dl>

      {mediaSlot && (
        <figure className="mt-6 mb-0">
          <div className="overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2">
            {mediaSlot}
          </div>
          {caption && (
            <figcaption className="mt-2 text-center text-xs text-[var(--text-muted)]">
              {caption}
            </figcaption>
          )}
        </figure>
      )}
    </section>
  )
}
