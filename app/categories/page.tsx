"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Layers } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchCategories } from "@/lib/api/marketplace"
import type { Category } from "@/types/marketplace"

export default function CategoriesPage() {
  const [categories, setCategories] = React.useState<Category[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Explore Marketplace
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">All Categories</h1>
        <p className="text-muted-foreground">
          Browse verified second-hand and brand-new items organized by category.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Layers className="mb-3 size-10 text-muted-foreground" />
            <p className="font-semibold">No categories found</p>
            <p className="text-sm text-muted-foreground">
              Categories created by the admin will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link key={cat._id} href={`/listings?categoryId=${cat._id}`}>
              <Card className="group h-full overflow-hidden border-border/80 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
                <div className="relative aspect-[16/9] w-full bg-muted">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="bg-purple-gradient flex size-full items-center justify-center text-white">
                      <Layers className="size-10" />
                    </div>
                  )}
                </div>
                <CardContent className="space-y-2 p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold group-hover:text-primary">
                      {cat.name}
                    </h2>
                    <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
                      {cat.listingCount ?? 0} items
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {cat.description || "Explore curated deals in this category."}
                  </p>
                  <p className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-primary">
                    Browse {cat.name} <ArrowRight className="size-3.5" />
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
