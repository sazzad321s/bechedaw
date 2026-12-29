import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { getAuth } from "@/lib/auth"

export const getServerSession = cache(async () => {
  const auth = await getAuth()

  return auth.api.getSession({
    headers: await headers(),
  })
})

export async function requireUser() {
  const session = await getServerSession()

  if (!session?.user) {
    redirect("/login")
  }

  const user = session.user as typeof session.user & {
    isBanned?: boolean
    isBlocked?: boolean
  }

  if (user.isBanned || user.isBlocked) {
    redirect("/login?blocked=1")
  }

  return session
}
