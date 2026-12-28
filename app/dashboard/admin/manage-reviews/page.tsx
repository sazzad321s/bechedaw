"use client"

import * as React from "react"
import { Star, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { adminDeleteReview, adminFetchReviews } from "@/lib/api/marketplace"

export default function AdminManageReviewsPage() {
  const [reviews, setReviews] = React.useState<
    Array<{
      _id: string
      rating: number
      comment: string
      createdAt: string
      reviewerName?: string
      reviewerEmail?: string
      listingTitle?: string
    }>
  >([])
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback(() => {
    setLoading(true)
    adminFetchReviews()
      .then(setReviews)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleDelete(id: string) {
    if (!window.confirm("Remove this review?")) return
    try {
      await adminDeleteReview(id)
      toast.add({ title: "Review removed", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  if (loading) return <Skeleton className="h-64 rounded-2xl" />

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Reviews</CardTitle>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No reviews found.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div
                key={r._id}
                className="flex items-start justify-between gap-4 rounded-2xl border p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{r.listingTitle}</p>
                    <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-500">
                      <Star className="size-3.5 fill-current" /> {r.rating}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    By {r.reviewerName} ({r.reviewerEmail})
                  </p>
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </div>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(r._id)}>
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
