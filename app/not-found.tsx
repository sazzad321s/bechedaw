import Link from "next/link"
import { SearchX } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="bg-purple-gradient mb-5 flex size-16 items-center justify-center rounded-2xl text-white">
        <SearchX className="size-8" />
      </div>
      <h1 className="font-display text-4xl font-bold">404 — Page Not Found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The page or listing you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/">
          <Button variant="outline">Go Home</Button>
        </Link>
        <Link href="/listings">
          <Button className="bg-purple-gradient text-white">Browse Listings</Button>
        </Link>
      </div>
    </div>
  )
}
