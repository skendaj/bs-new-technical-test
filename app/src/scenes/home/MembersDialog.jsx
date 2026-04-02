import { useState, useEffect } from "react"
import PropTypes from "prop-types"
import * as LucideIcons from "lucide-react"
import { Trash2 } from "lucide-react"
import toast from "react-hot-toast"

import api from "@/services/api"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const AddButtonLabel = ({ count }) => {
  if (count === 0) return "Select members to add"
  const noun = count > 1 ? "members" : "member"
  return `Add ${count} ${noun}`
}

const MembersDialog = ({ open, onOpenChange, project, onChanged }) => {
  const [selectedMemberIds, setSelectedMemberIds] = useState([])
  const [availableUsers, setAvailableUsers] = useState([])
  const [currentMembers, setCurrentMembers] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchAvailableUsers = async () => {
    if (!project) return
    try {
      const { ok, data } = await api.post("/user/search", {
        per_page: 200,
        excludeIds: project.memberIds || [],
      })
      if (!ok) return toast.error("Failed to fetch users")
      setAvailableUsers(data.users)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchCurrentMembers = async () => {
    if (!project || !(project.memberIds || []).length) {
      setCurrentMembers([])
      return
    }
    try {
      const { ok, data } = await api.post("/user/search", {
        per_page: 200,
        includeIds: project.memberIds,
      })
      if (!ok) return
      setCurrentMembers(data.users)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    if (!open || !project) return
    setLoading(true)
    Promise.all([fetchAvailableUsers(), fetchCurrentMembers()]).finally(() => setLoading(false))
  }, [open, project])

  const handleClose = () => {
    setSelectedMemberIds([])
    setAvailableUsers([])
    setCurrentMembers([])
    setLoading(false)
    onOpenChange(false)
  }

  const addMemberToProject = async () => {
    if (!project || selectedMemberIds.length === 0) return

    const nextMemberIds = [...new Set([...(project.memberIds || []), ...selectedMemberIds])]

    try {
      const { ok } = await api.put(`/project/${project._id}`, { memberIds: nextMemberIds })
      if (!ok) return toast.error("Failed to add members")

      const count = selectedMemberIds.length
      const successMsg = count > 1 ? `${count} members added` : "Member added"
      toast.success(successMsg)
      setSelectedMemberIds([])
      onChanged()
    } catch (error) {
      console.error(error)
    }
  }

  const removeMemberFromProject = async (memberId) => {
    if (!project) return

    const nextMemberIds = (project.memberIds || []).filter((id) => id !== memberId)

    try {
      const { ok } = await api.put(`/project/${project._id}`, { memberIds: nextMemberIds })
      if (!ok) return toast.error("Failed to remove member")

      toast.success("Member removed")
      onChanged()
    } catch (error) {
      console.error(error)
    }
  }

  if (!project) return null

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleClose() }}>
      <DialogContent className="rounded sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            Project members
            {(project.memberIds || []).length > 0 && (
              <span className="ml-2 rounded bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
                {(project.memberIds || []).length}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>
        <div className="flex gap-4" style={{ minHeight: 200 }}>
          {loading ? (
            <div className="flex w-full items-center justify-center">
              <LucideIcons.Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (<>
          <div className="flex w-1/2 flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">Add members</p>
            {availableUsers.length === 0 ? (
              <p className="rounded bg-muted px-3 py-2 text-xs text-muted-foreground">All users are already members.</p>
            ) : (
              <>
                <div className="no-scrollbar flex-1 space-y-1.5 overflow-y-auto" style={{ maxHeight: 320 }}>
                  {availableUsers.map((u) => {
                    const isSelected = selectedMemberIds.includes(u._id)
                    const initials = (u.name || u.email || "?").slice(0, 2).toUpperCase()
                    return (
                      <button
                        key={u._id}
                        type="button"
                        onClick={() => setSelectedMemberIds(
                          isSelected
                            ? selectedMemberIds.filter((id) => id !== u._id)
                            : [...selectedMemberIds, u._id]
                        )}
                        className={`flex w-full items-center gap-2 rounded border px-2 py-2 ${
                          isSelected ? "border-primary/30 bg-primary/10" : "border-transparent bg-muted/30 hover:bg-muted/60"
                        }`}
                      >
                        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded text-[10px] font-semibold ${
                          isSelected ? "bg-primary text-white" : "bg-primary/10 text-primary"
                        }`}>
                          {isSelected ? <LucideIcons.Check className="h-3 w-3" /> : initials}
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                          <p className="truncate text-sm font-medium text-foreground">{u.name || u.email}</p>
                          {u.name && u.email && (
                            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
                <Button
                  className="w-full rounded"
                  onClick={addMemberToProject}
                  disabled={selectedMemberIds.length === 0}
                >
                  <LucideIcons.UserPlus className="mr-1.5 h-4 w-4" />
                  <AddButtonLabel count={selectedMemberIds.length} />
                </Button>
              </>
            )}
          </div>

          <div className="w-px self-stretch bg-border" />
          <div className="flex w-1/2 flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              Current members
              {currentMembers.length > 0 && (
                <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  {currentMembers.length}
                </span>
              )}
            </p>
            {currentMembers.length === 0 ? (
              <p className="rounded bg-muted px-3 py-2 text-xs text-muted-foreground">No members yet.</p>
            ) : (
              <div className="no-scrollbar space-y-1.5 overflow-y-auto" style={{ maxHeight: 320 }}>
                {currentMembers.map((member) => {
                  const initials = (member.name || member.email || "?").slice(0, 2).toUpperCase()
                  return (
                    <div key={member._id} className="flex items-center gap-2 rounded border bg-muted/30 px-2 py-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-primary/10 text-[10px] font-semibold text-primary">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{member.name || member.email}</p>
                        {member.name && member.email && (
                          <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0 rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          if (!globalThis.confirm("Remove this member from the project?")) return
                          removeMemberFromProject(member._id)
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          </>)}
        </div>
      </DialogContent>
    </Dialog>
  )
}

MembersDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  project: PropTypes.object,
  onChanged: PropTypes.func.isRequired,
}

export default MembersDialog

