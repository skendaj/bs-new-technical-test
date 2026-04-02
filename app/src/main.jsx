import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App.jsx"
import "./index.css"

const forceLightTheme = () => {
	const root = document.documentElement

	root.classList.remove("dark")
	document.body.classList.remove("dark")
	root.style.colorScheme = "light"

	const lightVars = {
		"--background": "oklch(1 0 0)",
		"--foreground": "oklch(0.145 0 0)",
		"--card": "oklch(1 0 0)",
		"--card-foreground": "oklch(0.145 0 0)",
		"--popover": "oklch(1 0 0)",
		"--popover-foreground": "oklch(0.145 0 0)",
		"--primary": "oklch(0.488 0.243 264.376)",
		"--primary-foreground": "oklch(0.97 0.014 254.604)",
		"--secondary": "oklch(0.967 0.001 286.375)",
		"--secondary-foreground": "oklch(0.21 0.006 285.885)",
		"--muted": "oklch(0.97 0 0)",
		"--muted-foreground": "oklch(0.556 0 0)",
		"--accent": "oklch(0.97 0 0)",
		"--accent-foreground": "oklch(0.205 0 0)",
		"--border": "oklch(0.922 0 0)",
		"--input": "oklch(0.922 0 0)",
		"--ring": "oklch(0.708 0 0)",
		"--sidebar": "oklch(0.985 0 0)",
		"--sidebar-foreground": "oklch(0.145 0 0)",
		"--sidebar-primary": "oklch(0.546 0.245 262.881)",
		"--sidebar-primary-foreground": "oklch(0.97 0.014 254.604)",
		"--sidebar-accent": "oklch(0.97 0 0)",
		"--sidebar-accent-foreground": "oklch(0.205 0 0)",
		"--sidebar-border": "oklch(0.922 0 0)",
		"--sidebar-ring": "oklch(0.708 0 0)",
	}

	for (const [key, value] of Object.entries(lightVars)) {
		root.style.setProperty(key, value)
	}
}

forceLightTheme()

ReactDOM.createRoot(document.getElementById("root")).render(<App />)
