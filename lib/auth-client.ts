import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

import type { AppAuth } from "@/lib/auth"

export const authClient = createAuthClient({
  /** Same-origin by default: requests go to <current origin>/api/auth */
  plugins: [inferAdditionalFields<AppAuth>()],
})

export const { signIn, signUp, signOut, useSession } = authClient
