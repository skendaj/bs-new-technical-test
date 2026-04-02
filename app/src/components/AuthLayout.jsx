import { Navigate, Outlet } from "react-router-dom"

import useStore from "@/services/store"

const AuthLayout = () => {
  const { user } = useStore()
  if (user) return <Navigate to="/" replace={true} />
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Selego Task</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Budget Tracker</h1>
        </div>
        <div className="rounded border bg-white p-6">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
