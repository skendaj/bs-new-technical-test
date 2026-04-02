import PropTypes from "prop-types"

const EmptyState = ({ message }) => (
  <div className="flex min-h-[120px] flex-col items-center justify-center rounded border border-dashed p-6 text-center">
    <p className="text-sm text-muted-foreground">{message}</p>
  </div>
)

EmptyState.propTypes = { message: PropTypes.string.isRequired }

export default EmptyState
