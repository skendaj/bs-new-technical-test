import PropTypes from "prop-types"

import ProjectMeta from "./ProjectMeta"
import ProjectActions from "./ProjectActions"

const ProjectHeader = ({ project, spent, onManageMembers, onDelete }) => (
  <div className="flex min-w-0 items-start justify-between gap-4">
    <ProjectMeta project={project} spent={spent} />
    <ProjectActions
      memberCount={(project.memberIds || []).length}
      onManageMembers={onManageMembers}
      onDelete={onDelete}
    />
  </div>
)

ProjectHeader.propTypes = {
  project: PropTypes.object.isRequired,
  spent: PropTypes.number.isRequired,
  onManageMembers: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
}

export default ProjectHeader

