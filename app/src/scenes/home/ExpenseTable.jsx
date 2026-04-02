import PropTypes from "prop-types"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import EmptyState from "@/components/EmptyState"
import ExpenseRow from "./ExpenseRow"

const ExpenseTable = ({ expenses, onDelete }) => (
  <div className="overflow-hidden rounded border bg-white">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>
              <EmptyState message="No expenses recorded for this project yet." />
            </TableCell>
          </TableRow>
        ) : (
          expenses.map((expense) => (
            <ExpenseRow key={expense._id} expense={expense} onDelete={onDelete} />
          ))
        )}
      </TableBody>
    </Table>
  </div>
)

ExpenseTable.propTypes = {
  expenses: PropTypes.array.isRequired,
  onDelete: PropTypes.func.isRequired,
}

export default ExpenseTable

