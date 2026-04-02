import { useEffect, useState } from "react"
import { Navigate, Outlet } from "react-router-dom"

import NavBar from "@/components/NavBar"
import Loader from "@/components/loader"
import useStore from "@/services/store"
import api from "@/services/api"

const UserLayout = () => {
  const [loading, setLoading] = useState(true)
  const { user, setUser, setOrganization } = useStore()
  const [openNewProject, setOpenNewProject] = useState(false)
  const [navVersion, setNavVersion] = useState(0)

  const fetchUser = async () => {
    try {
      const { ok, token, user } = await api.get("/user/signin_token")
      if (!ok) {
        setUser(null)
        return
      }
      api.setToken(token)
      setUser(user)
      setOrganization(user.organisation_name || null)
    } catch (e) {
      console.error(e)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [])

  if (loading) return <Loader />
  if (!user) return <Navigate to="/auth" replace={true} />

  return (
    <div className="flex h-screen overflow-hidden bg-muted/30 p-3">
      <aside className="hidden shrink-0 md:block">
        <NavBar onNewProject={() => setOpenNewProject(true)} navVersion={navVersion} />
      </aside>
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden p-3">
        <div className="flex-1 overflow-auto">
          <Outlet context={{ openNewProject, setOpenNewProject, onProjectCreated: () => setNavVersion((v) => v + 1) }} />
        </div>
      </main>
    </div>
  )
}

export default UserLayout
