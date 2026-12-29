import { redirect } from "next/navigation"

import { getDashboardPath, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

import { RegisterForm } from "./register-form"

export const dynamic = "force-dynamic"

export default async function RegisterPage() {
  const session = await getServerSession()
  const user = session?.user as
    | { role?: unknown; isBanned?: boolean; isBlocked?: boolean }
    | undefined

  if (user && !user.isBanned && !user.isBlocked) {
    redirect(getDashboardPath(normalizeRole(user.role)))
  }

  return <RegisterForm />
}
