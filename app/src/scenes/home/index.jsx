import { useEffect, useState } from "react"
import { LayoutGrid, List, Plus } from "lucide-react"
import { PointerSensor, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"
import toast from "react-hot-toast"
import { useNavigate, useParams, useOutletContext } from "react-router-dom"

import api from "@/services/api"
import { Button } from "@/components/ui/button"
import { LANE_STATUS } from "@/utils/constants"
import CreateProjectDialog from "./CreateProjectDialog"
import CreateExpenseDialog from "./CreateExpenseDialog"
import MembersDialog from "./MembersDialog"
import WelcomeDashboard from "./WelcomeDashboard"
import ProjectHeader from "./ProjectHeader"
import KanbanBoard from "./KanbanBoard"
import ExpenseTable from "./ExpenseTable"

export default function Home() {
  const navigate = useNavigate()
  const { projectId } = useParams()
  const { openNewProject, setOpenNewProject, onProjectCreated } = useOutletContext()

  const [projects, setProjects] = useState([])
  const [projectTotals, setProjectTotals] = useState({})
  const [expenseView, setExpenseView] = useState("board")

  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false)
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false)
  const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false)

  const [plannedExpenses, setPlannedExpenses] = useState([])
  const [inProgressExpenses, setInProgressExpenses] = useState([])
  const [doneExpenses, setDoneExpenses] = useState([])
  const [activeExpense, setActiveExpense] = useState(null)

  const selectedProject = projects.find((p) => p._id === projectId)
  const allProjectExpenses = [...plannedExpenses, ...inProgressExpenses, ...doneExpenses]

  const fetchProjects = async () => {
    try {
      const { ok, data } = await api.post("/project/search", { limit: 200, offset: 0 })
      if (!ok) return toast.error("Failed to fetch projects")
      setProjects(data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchProjectTotals = async () => {
    try {
      const { ok, data } = await api.post("/expense/totals", {})
      if (!ok) return toast.error("Failed to fetch totals")
      setProjectTotals(data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchLaneExpenses = async () => {
    if (!projectId) return
    try {
      const [plannedRes, inProgressRes, doneRes] = await Promise.all([
        api.post("/expense/search", { projectId, status: "planned", limit: 500, offset: 0 }),
        api.post("/expense/search", { projectId, status: "in-progress", limit: 500, offset: 0 }),
        api.post("/expense/search", { projectId, status: "done", limit: 500, offset: 0 }),
      ])
      if (!plannedRes.ok || !inProgressRes.ok || !doneRes.ok) return toast.error("Failed to fetch expenses")
      setPlannedExpenses(plannedRes.data)
      setInProgressExpenses(inProgressRes.data)
      setDoneExpenses(doneRes.data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchData = async () => {
    await Promise.all([fetchProjects(), fetchProjectTotals()])
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (!openNewProject) return
    setIsProjectDialogOpen(true)
    setOpenNewProject(false)
  }, [openNewProject])

  useEffect(() => {
    if (!projectId) return
    setPlannedExpenses([])
    setInProgressExpenses([])
    setDoneExpenses([])
    fetchLaneExpenses()
  }, [projectId])

  const deleteProject = async (id) => {
    try {
      const { ok } = await api.delete(`/project/${id}`)
      if (!ok) return toast.error("Failed to delete project")
      toast.success("Project deleted")
      if (projectId === id) navigate("/")
      await fetchData()
      onProjectCreated()
    } catch (error) {
      console.error(error)
    }
  }

  const deleteExpense = async (expenseId) => {
    try {
      const { ok } = await api.delete(`/expense/${expenseId}`)
      if (!ok) return toast.error("Failed to delete expense")
      toast.success("Expense deleted")
      await fetchLaneExpenses()
      await fetchProjectTotals()
    } catch (error) {
      console.error(error)
    }
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const getLaneForId = (id) => {
    if (LANE_STATUS.has(String(id))) return String(id)
    if (plannedExpenses.some((e) => e._id === id)) return "planned"
    if (inProgressExpenses.some((e) => e._id === id)) return "in-progress"
    if (doneExpenses.some((e) => e._id === id)) return "done"
    return null
  }

  const onDragStart = (event) => {
    const expense = [...plannedExpenses, ...inProgressExpenses, ...doneExpenses].find((e) => e._id === event.active.id)
    setActiveExpense(expense || null)
  }

  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!active || !over) return

    const activeLane = getLaneForId(active.id)
    const overLane = getLaneForId(over.id)
    if (!activeLane || !overLane) return

    const expense = [...plannedExpenses, ...inProgressExpenses, ...doneExpenses].find((e) => e._id === active.id)
    if (!expense) return

    if (activeLane === overLane) {
      const getItems = (lane) => {
        if (lane === "planned") return plannedExpenses
        if (lane === "in-progress") return inProgressExpenses
        return doneExpenses
      }
      const setItems = (lane, items) => {
        if (lane === "planned") return setPlannedExpenses(items)
        if (lane === "in-progress") return setInProgressExpenses(items)
        return setDoneExpenses(items)
      }
      const items = getItems(activeLane)
      const oldIndex = items.findIndex((e) => e._id === active.id)
      const newIndex = items.findIndex((e) => e._id === over.id)
      if (oldIndex === newIndex) return
      setItems(activeLane, arrayMove(items, oldIndex, newIndex))
      setActiveExpense(null)
      return
    }

    if (expense.status === overLane) return

    const remove = (arr) => arr.filter((e) => e._id !== active.id)
    const updated = { ...expense, status: overLane }
    const prevPlanned = plannedExpenses
    const prevInProgress = inProgressExpenses
    const prevDone = doneExpenses

    setPlannedExpenses(overLane === "planned" ? [...remove(plannedExpenses), updated] : remove(plannedExpenses))
    setInProgressExpenses(overLane === "in-progress" ? [...remove(inProgressExpenses), updated] : remove(inProgressExpenses))
    setDoneExpenses(overLane === "done" ? [...remove(doneExpenses), updated] : remove(doneExpenses))
    setActiveExpense(null)

    try {
      const { ok } = await api.put(`/expense/${active.id}`, { status: overLane })
      if (!ok) {
        setPlannedExpenses(prevPlanned)
        setInProgressExpenses(prevInProgress)
        setDoneExpenses(prevDone)
        return toast.error("Failed to move expense")
      }
      await fetchLaneExpenses()
    } catch (error) {
      setPlannedExpenses(prevPlanned)
      setInProgressExpenses(prevInProgress)
      setDoneExpenses(prevDone)
      console.error(error)
    }
  }

  return (
    <div className="space-y-5">
      <CreateProjectDialog
        open={isProjectDialogOpen}
        onOpenChange={setIsProjectDialogOpen}
        onCreated={async (newProjectId) => {
          await fetchData()
          onProjectCreated()
          navigate(`/projects/${newProjectId}`)
        }}
      />

      {selectedProject ? (
        <>
          <ProjectHeader
            project={selectedProject}
            spent={Number(projectTotals[selectedProject._id] || 0)}
            onManageMembers={() => setIsMembersDialogOpen(true)}
            onDelete={() => deleteProject(selectedProject._id)}
          />

          <CreateExpenseDialog
            open={isExpenseDialogOpen}
            onOpenChange={setIsExpenseDialogOpen}
            projectId={projectId}
            onCreated={async () => {
              await fetchLaneExpenses()
              await fetchProjectTotals()
            }}
          />

          <MembersDialog
            open={isMembersDialogOpen}
            onOpenChange={setIsMembersDialogOpen}
            project={selectedProject}
            onChanged={fetchProjects}
          />

          <div className="space-y-3 ml-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-2">
                <h2 className="text-base font-semibold text-foreground">Expenses</h2>
                <div className="flex overflow-hidden rounded border">
                  <button
                    type="button"
                    onClick={() => setExpenseView("board")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                      expenseView === "board" ? "bg-primary text-white" : "bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Board
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpenseView("list")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                      expenseView === "list" ? "bg-primary text-white" : "bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    List
                  </button>
                </div>
              </div>
              <Button size="sm" className="rounded" onClick={() => setIsExpenseDialogOpen(true)}>
                <Plus className="mr-1.5 h-4 w-4" />
                Add expense
              </Button>
            </div>

            {expenseView === "board" ? (
              <KanbanBoard
                sensors={sensors}
                plannedExpenses={plannedExpenses}
                inProgressExpenses={inProgressExpenses}
                doneExpenses={doneExpenses}
                onDragStart={onDragStart}
                onDragEnd={handleDragEnd}
                activeExpense={activeExpense}
              />
            ) : (
              <ExpenseTable
                expenses={allProjectExpenses}
                onDelete={deleteExpense}
              />
            )}
          </div>
        </>
      ) : (
        <WelcomeDashboard
          projects={projects}
          projectTotals={projectTotals}
          onCreateProject={() => setIsProjectDialogOpen(true)}
        />
      )}
    </div>
  )
}
