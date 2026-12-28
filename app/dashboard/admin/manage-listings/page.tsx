"use client"

import * as React from "react"
import { CheckCircle2, Search, Star, Trash2, XCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import {
  adminFetchAllListings,
  adminToggleListingFeature,
  adminUpdateListingStatus,
  deleteListing,
} from "@/lib/api/marketplace"
import type { Listing } from "@/types/marketplace"

export default function AdminManageListingsPage() {
  const [listings, setListings] = React.useState<Listing[]>([])
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback(() => {
    setLoading(true)
    adminFetchAllListings({ search, status })
      .then(setListings)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [search, status])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleStatus(id: string, next: "approved" | "rejected") {
    try {
      await adminUpdateListingStatus(id, next)
      toast.add({ title: `Listing ${next}`, type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  async function handleFeature(item: Listing) {
    try {
      await adminToggleListingFeature(item._id, !item.isFeatured)
      toast.add({
        title: item.isFeatured ? "Removed from featured" : "Marked as featured",
        type: "success",
      })
      load()
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Remove this listing permanently?")) return
    try {
      await deleteListing(id)
      toast.add({ title: "Listing removed", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Manage Listings</CardTitle>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listings..."
              className="h-9 pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : listings.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No listings found.</p>
        ) : (
          <div className="space-y-3">
            {listings.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border p-4 lg:flex-row lg:items-center"
              >
                <div className="space-y-1">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    ৳{Number(item.price).toLocaleString()} • {item.categoryName || "Category"} •{" "}
                    Seller: {item.sellerName || item.sellerEmail}
                  </p>
                  <div className="flex gap-1.5 pt-1">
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
                    {item.isFeatured && (
                      <Badge className="bg-purple-gradient border-0 text-white">Featured</Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {item.status !== "approved" && item.status !== "sold" && (
                    <Button
                      size="sm"
                      className="bg-purple-gradient text-white"
                      onClick={() => handleStatus(item._id, "approved")}
                    >
                      <CheckCircle2 className="mr-1.5 size-3.5" /> Approve
                    </Button>
                  )}
                  {item.status !== "rejected" && item.status !== "sold" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatus(item._id, "rejected")}
                    >
                      <XCircle className="mr-1.5 size-3.5" /> Reject
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => handleFeature(item)}>
                    <Star
                      className={`mr-1.5 size-3.5 ${
                        item.isFeatured ? "fill-amber-500 text-amber-500" : ""
                      }`}
                    />
                    {item.isFeatured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(item._id)}
                  >
                    <Trash2 className="size-3.5" />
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
