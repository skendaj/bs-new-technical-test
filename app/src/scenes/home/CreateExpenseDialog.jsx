import { useState } from "react"
import PropTypes from "prop-types"
import * as LucideIcons from "lucide-react"
import toast from "react-hot-toast"

import api from "@/services/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { INITIAL_EXPENSE_FORM } from "@/utils/constants"

const CreateExpenseDialog = ({ open, onOpenChange, projectId, onCreated }) => {
  const [form, setForm] = useState(INITIAL_EXPENSE_FORM)
  const [description, setDescription] = useState("")
  const [mode, setMode] = useState("manual")
  const [prefilling, setPrefilling] = useState(false)

  const handleClose = () => {
    setForm(INITIAL_EXPENSE_FORM)
    setDescription("")
    setMode("manual")
    onOpenChange(false)
  }

  const handleCreate = async () => {
    if (!projectId) return toast.error("Select a project first")

    try {
      const { ok } = await api.post("/expense", {
        projectId,
        title: form.title,
        notes: form.notes,
        category: form.category,
        status: form.status,
        amount: Number(form.amount),
      })
      if (!ok) return toast.error("Failed to create expense")

      toast.success("Expense created")
      setForm(INITIAL_EXPENSE_FORM)
      setDescription("")
      setMode("manual")
      onOpenChange(false)
      onCreated()
    } catch (error) {
      console.error(error)
    }
  }

  const prefillWithAi = async () => {
    if (!description.trim()) return toast.error("Describe the expense first")
    setPrefilling(true)
    try {
      const { ok, data } = await api.post("/ai/expense_prefill", { description })
      if (!ok) return toast.error("AI prefill failed")
      setForm({
        title: data.title || "",
        amount: data.amount !== "" && data.amount != null ? String(data.amount) : "",
        notes: data.notes || "",
        category: data.category || "",
        status: data.status || "planned",
      })
      setMode("manual")
      toast.success("Fields filled — review and adjust")
    } catch (error) {
      console.error(error)
      toast.error("AI prefill failed")
    } finally {
      setPrefilling(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleClose() }}>
      <DialogContent className="rounded max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create expense</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex border border-border rounded overflow-hidden">
            <button
              onClick={() => setMode("ai")}
              className={`flex-1 px-3 py-2 text-sm font-medium ${mode === "ai" ? "bg-primary text-white" : "text-muted-foreground hover:bg-muted"}`}
            >
              <LucideIcons.Sparkles className="inline h-3.5 w-3.5 mr-1.5" />
              Use AI
            </button>
            <button
              onClick={() => setMode("manual")}
              className={`flex-1 px-3 py-2 text-sm font-medium border-l border-border ${mode === "manual" ? "bg-primary text-white" : "text-muted-foreground hover:bg-muted"}`}
            >
              Manual
            </button>
          </div>

          {mode === "manual" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  className="rounded"
                  placeholder="e.g. Design mockups"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input
                  className="rounded"
                  type="number"
                  placeholder="e.g. 250"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  className="rounded capitalize"
                  placeholder="e.g. Design, Development, Tools"
                  value={form.category}
                  onChange={(e) => {
                    const val = e.target.value
                    setForm({ ...form, category: val.charAt(0).toUpperCase() + val.slice(1) })
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(value) => setForm({ ...form, status: value })}>
                  <SelectTrigger className="w-full rounded">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded">
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="done">Done</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  className="rounded"
                  placeholder="Any additional notes..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <Button className="w-full rounded" onClick={handleCreate}>Create</Button>
              </div>
            </div>
          )}

          {mode === "ai" && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Describe the expense in plain language — AI will fill the form fields for you to review.</p>
              <Textarea
                className="rounded text-sm min-h-[96px] resize-none focus-visible:border-primary focus-visible:ring-primary/30"
                placeholder="e.g. Paid €250 for a Figma license, it's a software subscription we already use…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <Button
                className="w-full rounded"
                onClick={prefillWithAi}
                disabled={prefilling || !description.trim()}
              >
                <LucideIcons.Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {prefilling ? "Filling…" : "Fill with AI"}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

CreateExpenseDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  projectId: PropTypes.string,
  onCreated: PropTypes.func.isRequired,
}

export default CreateExpenseDialog
