import { Suspense } from "react"
import { redirect } from "next/navigation"

import { getDashboardPath, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

import { LoginForm } from "./login-form"

export const dynamic = "force-dynamic"

export default async function LoginPage() {
  const session = await getServerSession()
  const user = session?.user as
    | { role?: unknown; isBanned?: boolean; isBlocked?: boolean }
    | undefined

  if (user && !user.isBanned && !user.isBlocked) {
    redirect(getDashboardPath(normalizeRole(user.role)))
  }

  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  )
}
