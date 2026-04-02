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
import { PROJECT_ICONS } from "@/utils/constants"

const IconPicker = ({ value, onChange }) => {
  const [search, setSearch] = useState("")
  const filtered = PROJECT_ICONS.filter((n) => n.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="space-y-2">
      <input
        type="text"
        placeholder="Search icons..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full rounded border border-border bg-muted px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <div className="grid max-h-36 grid-cols-8 gap-1 overflow-y-auto rounded border p-2">
        {filtered.length === 0
          ? <p className="col-span-8 py-3 text-center text-xs text-muted-foreground">No icons found</p>
          : filtered.map((name) => {
            const Icon = LucideIcons[name]
            if (!Icon) return null
            return (
              <button
                key={name}
                type="button"
                title={name}
                onClick={() => onChange(name)}
                className={`flex items-center justify-center rounded p-1.5 ${
                  value === name ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            )
          })
        }
      </div>
    </div>
  )
}

IconPicker.propTypes = { value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired }

const INITIAL_FORM = { name: "", description: "", budget: "", icon: "FolderKanban" }

const CreateProjectDialog = ({ open, onOpenChange, onCreated }) => {
  const [form, setForm] = useState(INITIAL_FORM)

  const handleClose = () => {
    setForm(INITIAL_FORM)
    onOpenChange(false)
  }

  const handleCreate = async () => {
    try {
      const { ok, data } = await api.post("/project", {
        name: form.name,
        description: form.description,
        budget: Number(form.budget),
        icon: form.icon || "FolderKanban",
      })
      if (!ok) return toast.error("Failed to create project")

      toast.success("Project created")
      setForm(INITIAL_FORM)
      onOpenChange(false)
      onCreated(data._id)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleClose() }}>
      <DialogContent className="rounded">
        <DialogHeader>
          <DialogTitle>Create project</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              className="rounded"
              placeholder="e.g. Website Redesign"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Budget</Label>
            <Input
              className="rounded"
              type="number"
              placeholder="e.g. 5000"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              className="rounded"
              placeholder="Short description of the project..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Icon</Label>
            <IconPicker value={form.icon} onChange={(icon) => setForm({ ...form, icon })} />
          </div>
          <Button className="w-full rounded" onClick={handleCreate}>Create</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

CreateProjectDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  onCreated: PropTypes.func.isRequired,
}

export default CreateProjectDialog
