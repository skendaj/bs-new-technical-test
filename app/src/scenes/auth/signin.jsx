import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { Eye, EyeOff } from "lucide-react"

import useStore from "@/services/store"
import api from "@/services/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const Signin = () => {
  const [values, setValues] = useState({ email: "admin@selego.co", password: "abc123$$" })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const { user, setUser } = useStore()

  const navigate = useNavigate()

  const send = async () => {
    setLoading(true)
    try {
      const { ok, user: nextUser, token } = await api.post("/user/signin", values)
      if (!ok || !token || !nextUser) return toast.error("Signin failed")

      api.setToken(token)
      setUser(nextUser)
      navigate("/")
    } catch (e) {
      console.error(e)
      toast.error(e.code || "Signin failed")
    } finally {
      setLoading(false)
    }
  }

  if (user) return <Navigate to="/" replace={true} />

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Your password"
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
      <div className="text-right text-xs">
        <Link to="/auth/forgot" className="text-primary">Forgot password?</Link>
      </div>
      <Button onClick={send} className="w-full rounded" disabled={loading}>
        {loading ? "Signing in..." : "Sign in"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        No account? <Link className="text-primary" to="/auth/signup">Create one</Link>
      </p>
    </div>
  )
}

export default Signin
