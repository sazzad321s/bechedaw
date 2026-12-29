import { redirect } from "next/navigation"

import { getDashboardPath, normalizeRole } from "@/lib/roles"
import { requireUser } from "@/lib/session"

export const dynamic = "force-dynamic"

export default async function DashboardIndexPage() {
  const session = await requireUser()

  redirect(getDashboardPath(normalizeRole(session.user.role)))
}
