"use client"

import * as React from "react"
import { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Filter, Search, SlidersHorizontal, X } from "lucide-react"

import { ListingCard } from "@/components/listing-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { useSession } from "@/lib/auth-client"
import {
  addToWishlist,
  fetchCategories,
  fetchListings,
  fetchWishlist,
  removeFromWishlist,
} from "@/lib/api/marketplace"
import type { Category, Listing, PaginationMeta } from "@/types/marketplace"

function ListingsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()

  const [search, setSearch] = React.useState(searchParams.get("search") || "")
  const [categoryId, setCategoryId] = React.useState(searchParams.get("categoryId") || "")
  const [condition, setCondition] = React.useState(searchParams.get("condition") || "")
  const [location, setLocation] = React.useState(searchParams.get("location") || "")
  const [minPrice, setMinPrice] = React.useState(searchParams.get("minPrice") || "")
  const [maxPrice, setMaxPrice] = React.useState(searchParams.get("maxPrice") || "")
  const [sort, setSort] = React.useState(searchParams.get("sort") || "newest")
  const [page, setPage] = React.useState(Number(searchParams.get("page") || "1") || 1)

  const [categories, setCategories] = React.useState<Category[]>([])
  const [listings, setListings] = React.useState<Listing[]>([])
  const [pagination, setPagination] = React.useState<PaginationMeta>({
    page: 1,
    limit: 12,
    totalResults: 0,
    totalPages: 1,
  })
  const [wishlistIds, setWishlistIds] = React.useState<Set<string>>(new Set())
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {})
  }, [])

  React.useEffect(() => {
    if (!session?.user) {
      setWishlistIds(new Set())
      return
    }
    fetchWishlist()
      .then((items) => setWishlistIds(new Set(items.map((i) => i._id))))
      .catch(() => {})
  }, [session?.user])

  // Sync URL params when filters change
  const syncUrl = React.useCallback(
    (nextPage = 1) => {
      const params = new URLSearchParams()
      if (search.trim()) params.set("search", search.trim())
      if (categoryId) params.set("categoryId", categoryId)
      if (condition) params.set("condition", condition)
      if (location.trim()) params.set("location", location.trim())
      if (minPrice) params.set("minPrice", minPrice)
      if (maxPrice) params.set("maxPrice", maxPrice)
      if (sort && sort !== "newest") params.set("sort", sort)
      if (nextPage > 1) params.set("page", String(nextPage))
      const qs = params.toString()
      router.replace(qs ? `/listings?${qs}` : "/listings", { scroll: false })
    },
    [search, categoryId, condition, location, minPrice, maxPrice, sort, router]
  )

  const loadListings = React.useCallback(
    async (targetPage: number) => {
      setLoading(true)
      try {
        const res = await fetchListings({
          search: search.trim() || undefined,
          categoryId: categoryId || undefined,
          condition: condition || undefined,
          location: location.trim() || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          sort,
          page: targetPage,
          limit: 12,
        })
        setListings(res.items)
        setPagination(res.pagination)
      } catch (err) {
        toast.add({
          title: "Failed to load listings",
          description: err instanceof Error ? err.message : "Please try again.",
          type: "error",
        })
      } finally {
        setLoading(false)
      }
    },
    [search, categoryId, condition, location, minPrice, maxPrice, sort]
  )

  React.useEffect(() => {
    loadListings(page)
  }, [loadListings, page])

  function applyFilters(e?: React.FormEvent) {
    e?.preventDefault()
    setPage(1)
    syncUrl(1)
    loadListings(1)
  }

  function resetFilters() {
    setSearch("")
    setCategoryId("")
    setCondition("")
    setLocation("")
    setMinPrice("")
    setMaxPrice("")
    setSort("newest")
    setPage(1)
    router.replace("/listings", { scroll: false })
  }

  async function handleToggleWishlist(listingId: string) {
    if (!session?.user) {
      toast.add({ title: "Please login to save items to your wishlist." })
      return
    }
    try {
      const saved = wishlistIds.has(listingId)
      const updated = saved ? await removeFromWishlist(listingId) : await addToWishlist(listingId)
      setWishlistIds(new Set(updated.map((i) => i._id)))
      toast.add({
        title: saved ? "Removed from wishlist" : "Added to wishlist",
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Error",
        description: err instanceof Error ? err.message : "Could not update wishlist",
        type: "error",
      })
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Verified Marketplace
          </p>
          <h1 className="font-display text-3xl font-bold">Browse Listings</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{pagination.totalResults}</span>{" "}
          approved listings
        </p>
      </div>

      {/* Filter Bar */}
      <Card className="mb-8 border-border/80">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={applyFilters} className="grid gap-3 md:grid-cols-6">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or description..."
                className="pl-9"
              />
            </div>

            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={condition}
              onChange={(e) => {
                setCondition(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Any Condition</option>
              <option value="new">New</option>
              <option value="like-new">Like New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>

            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City / Location"
            />

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Most Popular (Views)</option>
            </select>

            <div className="flex gap-2 md:col-span-3">
              <Input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min Price (৳)"
              />
              <Input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max Price (৳)"
              />
            </div>

            <div className="flex justify-end gap-2 md:col-span-3">
              <Button type="button" variant="outline" onClick={resetFilters}>
                <X className="mr-1.5 size-4" />
                Reset
              </Button>
              <Button type="submit" className="bg-purple-gradient text-white">
                <SlidersHorizontal className="mr-1.5 size-4" />
                Apply Filters
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-80 rounded-2xl" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Filter className="mb-3 size-10 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No matching listings found</h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Try adjusting your search keywords, price range, or category filters.
            </p>
            <Button onClick={resetFilters} variant="outline" className="mt-4">
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((item) => (
              <ListingCard
                key={item._id}
                listing={item}
                isWishlisted={wishlistIds.has(item._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => {
                  const next = page - 1
                  setPage(next)
                  syncUrl(next)
                }}
              >
                Previous
              </Button>
              <span className="px-3 text-sm text-muted-foreground">
                Page <strong className="text-foreground">{pagination.page}</strong> of{" "}
                <strong className="text-foreground">{pagination.totalPages}</strong>
              </span>
              <Button
                variant="outline"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  const next = page + 1
                  setPage(next)
                  syncUrl(next)
                }}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10">
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  )
}
