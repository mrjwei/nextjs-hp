import type { Lang } from "@/lib/i18n/config"

export type ProjectDisplayMeta = {
  thumbnail?: string
  thumbnailAlt?: Record<Lang, string>
  metricPills?: Record<Lang, string[]>
  scopeBadge?: Record<Lang, string>
}

const PROJECT_DISPLAY_META: Record<string, ProjectDisplayMeta> = {
  ManualProof: {
    thumbnail: "/ai-proofreading-for-technical-manuals/proofreader-pipeline-strip-my-work-undated.png",
    thumbnailAlt: {
      en: "AI proofreading pipeline overview for technical manuals",
      ja: "技術マニュアル向けAI校正パイプラインの概要図",
    },
    metricPills: {
      en: ["5-week client build", "Human review gates", "3-part case study"],
      ja: ["5週間のクライアント開発", "人の確認ゲート設計", "全3本の記録"],
    },
  },
  FuelDelivery: {
    thumbnail:
      "/from-design-assets-to-design-intent-building-a-shared-design-language-as-a-team-of-one/after_implemented.png",
    thumbnailAlt: {
      en: "FuelDelivery implemented interface built with the new design system",
      ja: "新しいデザインシステムで実装されたFuelDeliveryの画面",
    },
    metricPills: {
      en: ["~80 staff digitized", "First design system", "3-part case study"],
      ja: ["約80名規模の業務DX", "初のデザインシステム", "全3本の記録"],
    },
  },
  UIUX: {
    thumbnail: "/order-form-ui-ux-improvement/before-after-annotated.png",
    thumbnailAlt: {
      en: "Before and after comparison of the WAmazing booking order form",
      ja: "WAmazing予約注文フォームの改善前後比較",
    },
    metricPills: {
      en: ["200+ → ~4 inquiries/wk", "Booking flow redesign"],
      ja: ["問い合わせ 週200件超→約4件", "予約フォームUI/UX改善"],
    },
  },
  LingoBun: {
    thumbnail: "/lingobun-portfolio/screens-1.png",
    thumbnailAlt: {
      en: "LingoBun AI language-learning application screens",
      ja: "LingoBun AI語学学習アプリの画面",
    },
    metricPills: {
      en: ["Non-blocking AI UX", "Multimodal retention", "Production hardening"],
      ja: ["非ブロッキングAI検証", "マルチモーダル定着", "本番品質への改善"],
    },
  },
  "AI+Sec": {
    scopeBadge: {
      en: "Security Pipeline · Research",
      ja: "セキュリティパイプライン・研究",
    },
  },
  Redactionist: {
    scopeBadge: {
      en: "macOS Utility · Local-first",
      ja: "macOSユーティリティ・ローカル処理",
    },
  },
  AuStride: {
    scopeBadge: {
      en: "UX Research & Prototype · QUT HCD (2025)",
      ja: "UXリサーチ＆プロトタイプ · QUT HCD (2025)",
    },
  },
  "Design System Benchmarks": {
    scopeBadge: {
      en: "Design Systems · Benchmark",
      ja: "デザインシステム・ベンチマーク",
    },
  },
}

export function getProjectDisplayMeta(
  projectId: string,
  lang: Lang
): {
  thumbnail?: string
  thumbnailAlt?: string
  metricPills: string[]
  scopeBadge?: string
} {
  const entry = PROJECT_DISPLAY_META[projectId]
  return {
    thumbnail: entry?.thumbnail,
    thumbnailAlt: entry?.thumbnailAlt?.[lang],
    metricPills: entry?.metricPills?.[lang] ?? [],
    scopeBadge: entry?.scopeBadge?.[lang],
  }
}
