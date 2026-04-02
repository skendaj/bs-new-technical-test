import PropTypes from "prop-types"
import { BarChart3, FolderKanban, LayoutGrid, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

const WelcomeDashboard = ({ projects, projectTotals, onCreateProject }) => {
  const totalSpent = Object.values(projectTotals).reduce((a, b) => a + b, 0)
  const totalBudget = projects.reduce((a, p) => a + Number(p.budget || 0), 0)

  return (
    <div className="py-10 max-w-2xl mx-auto">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Welcome back</p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Budget Tracker</h1>
        <p className="text-muted-foreground text-sm">Keep your projects on track. Create a project, log expenses, and monitor budget status, all in one place.</p>
      </div>

      {projects.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="rounded border bg-white px-4 py-3">
            <p className="text-2xl font-bold text-foreground">{projects.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{projects.length === 1 ? "Project" : "Projects"}</p>
          </div>
          <div className="rounded border bg-white px-4 py-3">
            <p className="text-2xl font-bold text-foreground">
              €{totalSpent.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">Total spent</p>
          </div>
          <div className="rounded border bg-white px-4 py-3">
            <p className="text-2xl font-bold text-foreground">
              €{totalBudget.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">Total budget</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 mb-8 sm:grid-cols-3">
        <div className="rounded border bg-white px-4 py-4">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded bg-primary/10 text-primary">
            <FolderKanban className="h-4 w-4" />
          </div>
          <p className="text-sm font-semibold text-foreground">Organize projects</p>
          <p className="mt-1 text-xs text-muted-foreground">Create projects with budgets, icons, and descriptions to keep everything structured.</p>
        </div>
        <div className="rounded border bg-white px-4 py-4">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded bg-primary/10 text-primary">
            <LayoutGrid className="h-4 w-4" />
          </div>
          <p className="text-sm font-semibold text-foreground">Kanban board</p>
          <p className="mt-1 text-xs text-muted-foreground">Drag expenses across Planned, In Progress, and Done lanes with real-time updates.</p>
        </div>
        <div className="rounded border bg-white px-4 py-4">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded bg-primary/10 text-primary">
            <BarChart3 className="h-4 w-4" />
          </div>
          <p className="text-sm font-semibold text-foreground">Budget alerts</p>
          <p className="mt-1 text-xs text-muted-foreground">See at a glance whether you&apos;re under budget, approaching the limit, or over.</p>
        </div>
      </div>

      <Button className="rounded" onClick={onCreateProject}>
        <Plus className="mr-1.5 h-4 w-4" />
        {projects.length === 0 ? "Create your first project" : "New project"}
      </Button>
    </div>
  )
}

WelcomeDashboard.propTypes = {
  projects: PropTypes.array.isRequired,
  projectTotals: PropTypes.object.isRequired,
  onCreateProject: PropTypes.func.isRequired,
}

export default WelcomeDashboard
