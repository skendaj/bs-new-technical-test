export const EP_Group_ensTrainNet3 = [
  {
    value: "Organization A",
    email: "contact@organizationa.com"
  },
  {
    value: "Organization B",
    email: "info@organizationb.com"
  },
  {
    value: "Training Network 1",
    email: "support@trainingnetwork1.com"
  },
  {
    value: "Education Partner C",
    email: "partners@educationpartnerc.com"
  }
]

export const LANE_STATUS = new Set(["planned", "in-progress", "done"])

export const LANE_META = {
  planned: { dot: "bg-slate-400" },
  "in-progress": { dot: "bg-blue-500" },
  done: { dot: "bg-green-500" },
}

export const INITIAL_EXPENSE_FORM = { title: "", amount: "", notes: "", category: "", status: "planned" }

export const TOASTER_OPTIONS = {
  duration: 3500,
  style: {
    borderRadius: "14px",
    background: "#ffffff",
    color: "#0a0a0a",
    border: "1px solid #e5e7eb",
    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
    fontSize: "14px",
    fontWeight: "500",
    padding: "12px 16px",
  },
  success: { iconTheme: { primary: "#22c55e", secondary: "#fff" } },
  error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
}

export const EXPENSE_STATUS_CLASSES = {
  planned: "inline-flex items-center rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600",
  "in-progress": "inline-flex items-center rounded border border-lightblue bg-lightblue px-2 py-0.5 text-xs font-medium text-white",
  done: "inline-flex items-center rounded border border-lightgreen bg-lightgreen px-2 py-0.5 text-xs font-medium text-white",
}

export const EXPENSE_STATUS_LABELS = {
  planned: "Planned",
  "in-progress": "In Progress",
  done: "Done",
}

export const PROJECT_ICONS = [
  "FolderKanban", "Code2", "Globe", "Smartphone", "ShoppingCart",
  "BarChart3", "Rocket", "Palette", "Database", "Cloud",
  "Shield", "Cpu", "Music", "Camera", "BookOpen",
  "Briefcase", "Building2", "Layers", "Package", "Zap",
  "Star", "Trophy", "Leaf", "Target", "Megaphone",
  "Wrench", "FlaskConical", "Film", "Gamepad2", "HeartPulse",
]
