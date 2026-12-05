import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TMetadata } from "@/lib/content"
import type { Lang } from "@/lib/i18n/config"

const copy: Record<
  Lang,
  {
    role: string
    timeline: string
    context: string
    client: string
    liveDemo: string
    aiDisclosure: string
    confidential: string
  }
> = {
  en: {
    role: "Role",
    timeline: "Timeline",
    context: "Context",
    client: "Client",
    liveDemo: "Live demo",
    aiDisclosure: "AI disclosure",
    confidential: "Details anonymised at the client's request.",
  },
  ja: {
    role: "役割",
    timeline: "期間",
    context: "背景・領域",
    client: "クライアント",
    liveDemo: "ライブデモを見る",
    aiDisclosure: "AI活用の開示",
    confidential: "クライアントの意向により詳細は匿名化しています。",
  },
}

export function hasCaseStudyHeaderData(metadata?: Partial<TMetadata>): boolean {
  if (!metadata) return false
  return Boolean(
    metadata.heroImage ||
      metadata.timeline ||
      metadata.context ||
      metadata.metricPills?.length ||
      metadata.aiDisclosure ||
      metadata.liveDemoUrl ||
      metadata.tier === "flagship"
  )
}

export function CaseStudyHeader({
  title,
  thesis,
  metadata,
  lang = "en",
  showTitle = true,
}: {
  title?: string
  thesis?: string
  metadata?: Partial<TMetadata>
  lang?: Lang
  /** Set false when rendered inside an article that already prints its own `<h1>`. */
  showTitle?: boolean
}) {
  const t = copy[lang] ?? copy.en
  const heading = title ?? metadata?.title ?? ""
  const leadText = thesis ?? metadata?.result ?? metadata?.summary ?? ""
  const heroSrc = metadata?.heroImage
  const heroAlt = metadata?.heroAlt ?? heading
  const role = metadata?.role
  const timeline = metadata?.timeline ?? metadata?.duration
  const context = metadata?.context ?? metadata?.industry
  const client = metadata?.client
  const pills = (metadata?.metricPills ?? []).slice(0, 3)
  const liveDemoUrl = metadata?.liveDemoUrl
  const aiDisclosure = metadata?.aiDisclosure
  const confidential = metadata?.confidential

  const metaFields: Array<{ label: string; value: string }> = []
  if (role) metaFields.push({ label: t.role, value: role })
  if (timeline) metaFields.push({ label: t.timeline, value: timeline })
  if (context) metaFields.push({ label: t.context, value: context })
  if (client && metaFields.length < 3) {
    metaFields.push({ label: t.client, value: client })
  }

  const isExternalDemo = liveDemoUrl ? /^https?:\/\//i.test(liveDemoUrl) : false

  return (
    <header className="mb-10">
      {showTitle && heading && (
        <h1 className="display mb-4 text-3xl md:text-5xl leading-[1.08] text-[var(--text-strong)]">
          {heading}
        </h1>
      )}

      {leadText && (
        <p className="max-w-[65ch] text-lg leading-relaxed text-[var(--text-muted)] md:text-xl">
          {leadText}
        </p>
      )}

      {(pills.length > 0 || liveDemoUrl) && (
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {pills.map((pill) => (
            <span
              key={pill}
              className="inline-flex items-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-3 py-1 text-xs font-medium text-[var(--accent-text)]"
            >
              {pill}
            </span>
          ))}
          {liveDemoUrl && (
            <Button asChild variant="primary" size="sm" className="ml-auto sm:ml-1">
              {isExternalDemo ? (
                <a href={liveDemoUrl} target="_blank" rel="noopener noreferrer">
                  {t.liveDemo}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </a>
              ) : (
                <Link href={liveDemoUrl}>
                  {t.liveDemo}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </Link>
              )}
            </Button>
          )}
        </div>
      )}

      {metaFields.length > 0 && (
        <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-sunken)] p-5 sm:grid-cols-3">
          {metaFields.map((field) => (
            <div key={field.label}>
              <dt className="eyebrow mb-1">{field.label}</dt>
              <dd className="text-sm font-medium text-[var(--text-strong)]">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {aiDisclosure && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[var(--text-muted)]">
          <Sparkles aria-hidden className="mt-0.5 size-3.5 shrink-0 text-[var(--text-subtle)]" />
          <span>
            <span className="font-mono uppercase tracking-[var(--label-tracking)] text-[var(--text-subtle)] mr-1.5">
              {t.aiDisclosure}:
            </span>
            {aiDisclosure}
          </span>
        </p>
      )}

      {confidential && (
        <p className="mt-2 text-xs italic text-[var(--text-subtle)]">
          {t.confidential}
        </p>
      )}

      {heroSrc && (
        <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-sunken)]">
          <Image
            src={heroSrc}
            alt={heroAlt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1120px) 92vw, 1056px"
            className="object-cover"
          />
        </div>
      )}
    </header>
  )
}
