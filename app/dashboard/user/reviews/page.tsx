"use client"

import * as React from "react"
import { Star } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchMyReviews } from "@/lib/api/marketplace"

export default function UserReviewsPage() {
  const [reviews, setReviews] = React.useState<
    Array<{
      _id: string
      rating: number
      comment: string
      createdAt: string
      listingTitle: string
    }>
  >([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchMyReviews()
      .then(setReviews)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Skeleton className="h-52 rounded-2xl" />

  return (
    <Card className="border-border/80">
      <CardHeader>
        <CardTitle>My Reviews</CardTitle>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            You haven&apos;t submitted any reviews yet. Delivered orders can be reviewed from their
            order details page.
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-xl border p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{r.listingTitle}</p>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="size-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
