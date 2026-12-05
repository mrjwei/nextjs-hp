import { WorkCard } from "@/components/projects/work-card"
import { getProjectHref, hasProjectPage, type TProject } from "@/lib/content"
import { getProjectDisplayMeta } from "@/lib/content/project-display"
import type { Lang } from "@/lib/i18n/config"

// One card per project (see groupProjects): the lead post's card, linking to
// the project page with an article count when the project spans several
// posts (in either language), or straight to the post when it's the only one.
export function ProjectCard({
  project,
  lang = "en",
  variant = "default",
}: {
  project: TProject
  lang?: Lang
  variant?: "default" | "flagship" | "lab"
}) {
  const count = project.items.length
  const display = getProjectDisplayMeta(project.id, lang)
  const leadMeta = project.lead.metadata
  const thumbnail = leadMeta.heroImage ?? display.thumbnail ?? leadMeta.image
  const thumbnailAlt = leadMeta.heroAlt ?? display.thumbnailAlt
  const metricPills = leadMeta.metricPills?.length ? leadMeta.metricPills : display.metricPills

  return (
    <WorkCard
      work={project.lead}
      lang={lang}
      href={hasProjectPage(project) ? getProjectHref(project.id, lang) : undefined}
      articleCount={count}
      variant={variant}
      thumbnail={thumbnail}
      thumbnailAlt={thumbnailAlt}
      metricPills={metricPills}
      scopeBadge={display.scopeBadge}
      wrapperProps={{
        "data-work-track": project.track ?? "",
        "data-project-tier": project.tier ?? "",
      }}
    />
  )
}
