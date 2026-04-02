import PropTypes from "prop-types"

import { getBudgetState } from "@/utils"
import ProjectIcon from "@/components/ProjectIcon"

const ProjectMeta = ({ project, spent }) => {
  const budgetState = getBudgetState(spent, Number(project.budget || 0))

  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-primary/10 text-primary">
        <ProjectIcon name={project.icon} className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-bold tracking-tight text-foreground">{project.name}</h1>
        {project.description && (
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{project.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="shrink-0">Budget: <span className="font-medium text-foreground">€{Number(project.budget || 0).toFixed(2)}</span></span>
          <span className="shrink-0">Spent: <span className="font-medium text-foreground">€{spent.toFixed(2)}</span></span>
          <span className={budgetState.className}>{budgetState.label}</span>
        </div>
      </div>
    </div>
  )
}

ProjectMeta.propTypes = {
  project: PropTypes.object.isRequired,
  spent: PropTypes.number.isRequired,
}

export default ProjectMeta
