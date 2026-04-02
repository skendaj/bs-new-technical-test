import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import * as Sentry from "@sentry/browser"

import Auth from "@/scenes/auth"
import Home from "@/scenes/home"
import AuthLayout from "@/components/AuthLayout"
import UserLayout from "@/components/UserLayout"

import { environment, SENTRY_URL } from "./config"
import { TOASTER_OPTIONS } from "@/utils/constants"

if (environment === "production") {
  Sentry.init({ dsn: SENTRY_URL, environment: "app" })
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/auth/*" element={<Auth />} />
        </Route>
        <Route element={<UserLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:projectId" element={<Home />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <Toaster position="bottom-right" toastOptions={TOASTER_OPTIONS} />
    </BrowserRouter>
  )
}

