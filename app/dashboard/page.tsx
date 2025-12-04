"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { AdminDashboard } from "@/components/admin-dashboard"
import { VerificatorDashboard } from "@/components/verificator-dashboard"

export default function DashboardPage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  console.log("[v0] Dashboard - loading:", loading, "isAuthenticated:", isAuthenticated, "user:", user)

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      console.log("[v0] Not authenticated, redirecting to login")
      router.push("/login")
    }
  }, [isAuthenticated, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    console.log("[v0] No user, returning null")
    return null
  }

  console.log("[v0] Rendering dashboard for role:", user.role)
  return user.role === "admin" ? <AdminDashboard user={user} /> : <VerificatorDashboard user={user} />
}
