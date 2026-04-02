import PropTypes from "prop-types"
import * as LucideIcons from "lucide-react"

const ProjectIcon = ({ name, className }) => {
  const Icon = LucideIcons[name] || LucideIcons.FolderKanban
  return <Icon className={className} />
}

ProjectIcon.propTypes = { name: PropTypes.string, className: PropTypes.string }

export default ProjectIcon
