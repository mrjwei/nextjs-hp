import type { Lang } from "@/lib/i18n/config"

export type ProjectDisplayMeta = {
  thumbnail?: string
  thumbnailAlt?: Record<Lang, string>
  metricPills?: Record<Lang, string[]>
  scopeBadge?: Record<Lang, string>
}

const PROJECT_DISPLAY_META: Record<string, ProjectDisplayMeta> = {
  ManualProof: {
    thumbnail: "/images/projects/manualproof/hero.webp",
    thumbnailAlt: {
      en: "Recreated findings console showing fictional technical manual text with inline highlights on the left and finding cards with glossary reasons and suggested fixes on the right",
      ja: "作例マニュアルの本文中で指摘箇所をハイライトし、右側のカードに用語集の補足理由と修正案を並べて表示する結果画面の再現図",
    },
    metricPills: {
      en: ["12 → 0 stray-space FPs", "29 → 21 typo flags", "Zero silent auto-dismissal"],
      ja: ["スペース誤検出 12→0件", "誤字指摘 29→21件", "自動非表示なし(人が判断)"],
    },
  },
  FuelDelivery: {
    thumbnail: "/images/projects/fueldelivery/hero.webp",
    thumbnailAlt: {
      en: "Anonymised FuelDelivery workspace showing the dark-cockpit tank sensor list, docked customer and alert side-peek panel, and underlying DTCG and shadcn/ui v2 design infrastructure",
      ja: "匿名化したFuelDeliveryの画面。ダークコックピット型のセンサー一覧、顧客・アラート用サイドピークパネル、そして背後にあるDTCGトークンとshadcn/ui v2のデザイン基盤",
    },
    metricPills: {
      en: ["0 → v2 shadcn/ui system", "14 weekly AI-ops cycles", "3-part case study"],
      ja: ["0→v2 shadcn/ui基盤", "14週のAIデザインOps", "全3本の記録"],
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
