import Link from "next/link"
import { ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="bg-purple-gradient mb-5 flex size-16 items-center justify-center rounded-2xl text-white">
        <ShieldAlert className="size-8" />
      </div>
      <h1 className="font-display text-3xl font-bold">Unauthorized Access</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        You do not have permission to view this page. If you believe this is an error, please
        sign in with the appropriate account role.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
        <Link href="/dashboard">
          <Button className="bg-purple-gradient text-white">Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}
