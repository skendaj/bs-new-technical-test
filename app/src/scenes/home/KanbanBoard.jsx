import PropTypes from "prop-types"
import { DndContext, closestCorners, DragOverlay, useDroppable } from "@dnd-kit/core"
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { LANE_META } from "@/utils/constants"

const ExpenseCard = ({ expense }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: expense._id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`cursor-grab rounded border bg-white p-3 active:cursor-grabbing ${isDragging ? "opacity-40" : ""}`}
    >
      <p className="text-sm font-medium text-foreground">{expense.title}</p>
      <p className="text-xs capitalize text-muted-foreground">{expense.category}</p>
      <p className="mt-1.5 text-sm font-semibold text-foreground">€{Number(expense.amount || 0).toFixed(2)}</p>
    </div>
  )
}

ExpenseCard.propTypes = {
  expense: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string,
    category: PropTypes.string,
    amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
}

const ExpenseLane = ({ laneId, title, expenses }) => {
  const { setNodeRef, isOver } = useDroppable({ id: laneId })
  const meta = LANE_META[laneId] || { dot: "bg-gray-400" }

  return (
    <div className={`flex flex-col rounded border transition-colors ${isOver ? "border-primary/40 bg-primary/5" : "bg-muted/20"}`}>
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <span className={`h-2 w-2 shrink-0 rounded ${meta.dot}`} />
        <span className="text-sm font-medium text-foreground">{title}</span>
        <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{expenses.length}</span>
      </div>
      <SortableContext items={expenses.map((e) => e._id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex-1 space-y-2 p-3 min-h-[260px]">
          {expenses.length === 0
            ? <p className="pt-8 text-center text-xs text-muted-foreground">No expenses here yet</p>
            : expenses.map((expense) => <ExpenseCard key={expense._id} expense={expense} />)
          }
        </div>
      </SortableContext>
    </div>
  )
}

ExpenseLane.propTypes = {
  laneId: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  expenses: PropTypes.array.isRequired,
}

const KanbanBoard = ({ sensors, plannedExpenses, inProgressExpenses, doneExpenses, onDragStart, onDragEnd, activeExpense }) => {
  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="grid gap-4 md:grid-cols-3">
        <ExpenseLane laneId="planned" title="Planned" expenses={plannedExpenses} />
        <ExpenseLane laneId="in-progress" title="In Progress" expenses={inProgressExpenses} />
        <ExpenseLane laneId="done" title="Done" expenses={doneExpenses} />
      </div>
      <DragOverlay>
        {activeExpense ? (
          <div className="cursor-grabbing rounded border bg-white p-3">
            <p className="text-sm font-medium text-foreground">{activeExpense.title}</p>
            <p className="text-xs capitalize text-muted-foreground">{activeExpense.category}</p>
            <p className="mt-1.5 text-sm font-semibold text-foreground">€{Number(activeExpense.amount || 0).toFixed(2)}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

KanbanBoard.propTypes = {
  sensors: PropTypes.any.isRequired,
  plannedExpenses: PropTypes.array.isRequired,
  inProgressExpenses: PropTypes.array.isRequired,
  doneExpenses: PropTypes.array.isRequired,
  onDragStart: PropTypes.func.isRequired,
  onDragEnd: PropTypes.func.isRequired,
  activeExpense: PropTypes.object,
}

export default KanbanBoard
