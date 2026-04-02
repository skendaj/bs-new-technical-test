import PropTypes from "prop-types"
import { Trash2, Users } from "lucide-react"

import { Button } from "@/components/ui/button"

const ProjectActions = ({ memberCount, onManageMembers, onDelete }) => (
  <div className="flex shrink-0 items-center gap-2">
    <Button variant="outline" className="rounded" onClick={onManageMembers}>
      <Users className="mr-1.5 h-4 w-4" />
      Members
      {memberCount > 0 && (
        <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
          {memberCount}
        </span>
      )}
    </Button>
    <Button
      variant="ghost"
      size="icon"
      className="rounded text-destructive hover:bg-destructive/10 hover:text-destructive"
      onClick={() => {
        if (!window.confirm("Delete this project and all related expenses?")) return
        onDelete()
      }}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  </div>
)

ProjectActions.propTypes = {
  memberCount: PropTypes.number.isRequired,
  onManageMembers: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
}

export default ProjectActions
