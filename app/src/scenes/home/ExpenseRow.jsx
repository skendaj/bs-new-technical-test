import PropTypes from "prop-types"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { EXPENSE_STATUS_CLASSES, EXPENSE_STATUS_LABELS } from "@/utils/constants"

const ExpenseRow = ({ expense, onDelete }) => (
  <TableRow>
    <TableCell>{expense.title}</TableCell>
    <TableCell className="capitalize">{expense.category}</TableCell>
    <TableCell>
      <span className={EXPENSE_STATUS_CLASSES[expense.status] || EXPENSE_STATUS_CLASSES.planned}>
        {EXPENSE_STATUS_LABELS[expense.status] || expense.status}
      </span>
    </TableCell>
    <TableCell>€{Number(expense.amount || 0).toFixed(2)}</TableCell>
    <TableCell>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded text-destructive hover:bg-destructive/10"
        onClick={() => {
          if (!window.confirm("Delete this expense?")) return
          onDelete(expense._id)
        }}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </TableCell>
  </TableRow>
)

ExpenseRow.propTypes = {
  expense: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string,
    category: PropTypes.string,
    status: PropTypes.string,
    amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
}

export default ExpenseRow
