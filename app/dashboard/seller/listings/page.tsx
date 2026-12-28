"use client"

import * as React from "react"
import Link from "next/link"
import { Edit, Eye, PlusCircle, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { deleteListing, fetchMyListings } from "@/lib/api/marketplace"
import type { Listing } from "@/types/marketplace"

export default function SellerListingsPage() {
  const [listings, setListings] = React.useState<Listing[]>([])
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback(() => {
    setLoading(true)
    fetchMyListings()
      .then(setListings)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this listing?")) return
    try {
      await deleteListing(id)
      toast.add({ title: "Listing deleted", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      })
    }
  }

  if (loading) return <Skeleton className="h-64 rounded-2xl" />

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>My Listings</CardTitle>
        <Link href="/dashboard/seller/listings/create">
          <Button size="sm" className="bg-purple-gradient text-white">
            <PlusCircle className="mr-1.5 size-4" /> New Listing
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {listings.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            You haven&apos;t created any listings yet.
          </div>
        ) : (
          <div className="space-y-3">
            {listings.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    ৳{Number(item.price).toLocaleString()} • {item.categoryName || "Category"} •{" "}
                    <span className="inline-flex items-center gap-1">
                      <Eye className="size-3" /> {item.views} views
                    </span>{" "}
                    • {item.orderCount ?? 0} orders
                  </p>
                  <Badge
                    variant={
                      item.status === "approved" || item.status === "active"
                        ? "default"
                        : item.status === "rejected"
                          ? "destructive"
                          : "secondary"
                    }
                    className="capitalize"
                  >
                    {item.status}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Link href={`/dashboard/seller/listings/${item._id}/edit`}>
                    <Button size="sm" variant="outline">
                      <Edit className="mr-1.5 size-3.5" /> Edit
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(item._id)}
                  >
                    <Trash2 className="mr-1.5 size-3.5" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
