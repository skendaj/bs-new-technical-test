import { useState } from "react"
import PropTypes from "prop-types"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const ActionConfirmation = ({
  trigger,
  title,
  description,
  confirmText,
  cancelText,
  onConfirm,
  confirmVariant,
}) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    try {
      setLoading(true)
      await onConfirm()
      setOpen(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="rounded">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" className="rounded-lg" onClick={() => setOpen(false)} disabled={loading}>
            {cancelText}
          </Button>
          <Button type="button" variant={confirmVariant} className="rounded-lg" onClick={handleConfirm} disabled={loading}>
            {loading ? "Please wait..." : confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

ActionConfirmation.propTypes = {
  trigger: PropTypes.node.isRequired,
  title: PropTypes.string,
  description: PropTypes.string,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  confirmVariant: PropTypes.oneOf(["default", "destructive", "outline", "secondary", "ghost", "link"]),
}

ActionConfirmation.defaultProps = {
  title: "Confirm action",
  description: "Are you sure you want to continue?",
  confirmText: "Confirm",
  cancelText: "Cancel",
  confirmVariant: "destructive",
}

export default ActionConfirmation
