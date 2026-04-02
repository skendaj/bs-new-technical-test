import { useState } from "react"
import queryString from "query-string"
import toast from "react-hot-toast"
import { useNavigate, useLocation } from "react-router-dom"
import { Eye, EyeOff } from "lucide-react"

import api from "@/services/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const Reset = () => {
  const [values, setValues] = useState({ password: "", password1: "" })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()

  const send = async () => {
    try {
      if (values.password !== values.password1) return toast.error("Passwords do not match")

      setLoading(true)
      const { token } = queryString.parse(location.search)
      const res = await api.post("/user/forgot_password_reset", { ...values, token })
      if (!res.ok) return toast.error("Reset failed")

      toast.success("Success!")
      navigate("/")
    } catch (e) {
      toast.error(`Error\n${e?.code}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <p className="border bg-muted p-2 text-xs text-muted-foreground">Password format: minimum 6 characters and at least one letter.</p>
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="New password"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            className="pr-10"
          />
          <Button
            type="button"
            variant="ghost"
            className="absolute right-0 top-0 h-full rounded-r-3xl px-3"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="password1">Confirm password</Label>
        <div className="relative">
          <Input
            id="password1"
            type={showPasswordConfirm ? "text" : "password"}
            placeholder="Repeat password"
            value={values.password1}
            onChange={(e) => setValues({ ...values, password1: e.target.value })}
            className="pr-10"
          />
          <Button
            type="button"
            variant="ghost"
            className="absolute right-0 top-0 h-full rounded-r-3xl px-3"
            onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
          >
            {showPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <Button onClick={send} className="w-full rounded" disabled={loading}>
        {loading ? "Saving..." : "Create"}
      </Button>
    </div>
  )
}

export default Reset
