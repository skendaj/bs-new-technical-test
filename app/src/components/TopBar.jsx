import { useNavigate } from "react-router-dom"
import { LogOut, UserCircle2 } from "lucide-react"

import useStore from "@/services/store"
import api from "@/services/api"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const TopBar = () => {
  return (
    <div className="flex h-full w-full items-center justify-end px-4">
      <ProfileMenu />
    </div>
  )
}

const ProfileMenu = () => {
  const { user, setUser } = useStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await api.post("/user/logout")
    } catch (error) {
      console.error("Logout error:", error)
    }
    setUser(null)
    api.removeToken()
    navigate("/auth")
  }

  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : "US"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="rounded-none px-3">
          <UserCircle2 className="mr-2 h-4 w-4" />
          {initials}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-none">
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer rounded-none">
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default TopBar
