import { useEffect, useState } from "react"
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom"
import * as LucideIcons from "lucide-react"
import { LogOut, PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react"
import PropTypes from "prop-types"

import api from "@/services/api"
import useStore from "@/services/store"
import { Button } from "@/components/ui/button"

const NavBar = ({ onNewProject, navVersion }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, setUser } = useStore()
  const organization = useStore((s) => s.organization)
  const [collapsed, setCollapsed] = useState(false)
  const [projects, setProjects] = useState([])
  const [projectTotals, setProjectTotals] = useState({})

  const activeMatch = matchPath("/projects/:projectId/*", location.pathname)
  const activeProjectId = activeMatch?.params?.projectId

  const fetchProjects = async () => {
    try {
      const { ok, data } = await api.post("/project/search", { limit: 200, offset: 0 })
      if (!ok) return
      setProjects(data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchTotals = async () => {
    try {
      const { ok, data } = await api.post("/expense/totals", {})
      if (!ok) return
      setProjectTotals(data)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchProjects()
    fetchTotals()
  }, [navVersion])

  const handleLogout = async () => {
    try {
      await api.post("/user/logout")
    } catch (error) {
      console.error("Logout error:", error)
    }
    setUser(null)
    api.removeToken()
    navigate("/auth")
  }

  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : "US"

  return (
    <div className={`flex h-full flex-col overflow-hidden rounded border border-sidebar-border bg-sidebar text-sidebar-foreground ${collapsed ? "w-16" : "w-64"}`}>
      <div className={`border-b border-sidebar-border pt-4 pb-3 ${collapsed ? "px-2" : "px-4"}`}>
        <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between"}`}>
          {!collapsed && (
            <Link to="/" className="block">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">Selego Task</p>
              <h2 className="mt-0.5 text-lg font-bold text-sidebar-foreground">Budget Tracker</h2>
            </Link>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="shrink-0 rounded text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {!collapsed && (
        <div className="px-5 pt-3 pb-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">Projects</p>
        </div>
      )}

      <div className={`flex-1 py-1 overflow-y-auto ${collapsed ? "px-2 no-scrollbar" : "px-3 sidebar-scroll"}`}>
        <div className="space-y-1">
          {projects.length === 0 && !collapsed && (
            <p className="px-2 py-2 text-xs text-sidebar-foreground/40">No projects yet</p>
          )}
          {projects.map((project) => {
            const isActive = activeProjectId === project._id
            const ProjectIcon = LucideIcons[project.icon] || LucideIcons.FolderKanban
            const isOverBudget = project.budget > 0 && (projectTotals[project._id] || 0) > project.budget
            return (
              <Link to={`/projects/${project._id}`} key={project._id} className="block">
                <div
                  className={`flex items-center gap-2.5 rounded px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  } ${collapsed ? "justify-center" : ""}`}
                >
                  <div className="relative shrink-0">
                    <ProjectIcon className="h-4 w-4" />
                    {isOverBudget && collapsed && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded bg-lightred" />
                    )}
                  </div>
                  {!collapsed && <span className="truncate flex-1">{project.name}</span>}
                  {isOverBudget && !collapsed && <span className="h-2 w-2 shrink-0 rounded bg-lightred" />}
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <div className={`border-t border-sidebar-border py-2 ${collapsed ? "px-2" : "px-3"}`}>
        <button
          type="button"
          onClick={() => onNewProject()}
          className={`flex w-full items-center gap-2.5 rounded px-3 py-2 text-sm font-medium text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground ${collapsed ? "justify-center" : ""}`}
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!collapsed && "New project"}
        </button>
      </div>

      <div className={`border-t border-sidebar-border py-3 ${collapsed ? "px-2" : "px-3"}`}>
        <div className={`mb-2 flex items-center gap-2.5 px-2 py-1.5 ${collapsed ? "justify-center" : ""}`}>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-sidebar-accent text-xs font-bold text-sidebar-foreground">
            {initials}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-sidebar-foreground">{user?.name || user?.email || initials}</p>
              {organization && <p className="truncate text-xs text-sidebar-foreground/50">{organization}</p>}
            </div>
          )}
        </div>
        <button
          type="button"
          className={`flex w-full items-center gap-2.5 rounded px-3 py-2 text-sm font-medium text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground ${collapsed ? "justify-center" : ""}`}
          onClick={() => {
            if (!window.confirm("Are you sure you want to log out?")) return
            handleLogout()
          }}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && "Logout"}
        </button>
      </div>
    </div>
  )
}

NavBar.propTypes = {
  onNewProject: PropTypes.func.isRequired,
  navVersion: PropTypes.number.isRequired,
}

export default NavBar
