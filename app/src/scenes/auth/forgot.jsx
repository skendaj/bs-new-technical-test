import { useState } from "react"
import validator from "validator"
import toast from "react-hot-toast"

import api from "@/services/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const Forgot = () => {
  const [done, setDone] = useState(false)
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)

  const send = async () => {
    try {
      if (!validator.isEmail(email)) return toast.error("Invalid email address")

      setLoading(true)
      const res = await api.post("/user/forgot_password", { email })
      if (!res.ok) return toast.error("Request failed")

      toast.success("Sent")
      setDone(true)
    } catch (e) {
      toast.error(e.code || "Error")
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return <p className="text-sm text-muted-foreground">Password reset link has been sent to your email address.</p>
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Enter your email address to receive a reset link.</p>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <Button type="button" onClick={send} className="w-full rounded" disabled={loading}>
        {loading ? "Sending..." : "Send link"}
      </Button>
    </div>
  )
}

export default Forgot
