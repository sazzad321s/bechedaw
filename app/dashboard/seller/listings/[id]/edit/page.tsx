"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { Loader2, Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  fetchCategories,
  fetchListingById,
  updateListing,
} from "@/lib/api/marketplace"
import type { Category, ListingCondition } from "@/types/marketplace"

export default function EditListingPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()

  const [categories, setCategories] = React.useState<Category[]>([])
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [categoryId, setCategoryId] = React.useState("")
  const [condition, setCondition] = React.useState<ListingCondition>("like-new")
  const [price, setPrice] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [imageUrl, setImageUrl] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!params.id) return
    Promise.all([fetchCategories(), fetchListingById(params.id)])
      .then(([cats, item]) => {
        setCategories(cats)
        setTitle(item.title)
        setDescription(item.description)
        setCategoryId(item.categoryId)
        setCondition(item.condition)
        setPrice(String(item.price))
        setLocation(item.location)
        setImageUrl((item.images || []).join(", "))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [params.id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!params.id) return
    setSaving(true)
    try {
      const images = imageUrl
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      await updateListing(params.id, {
        title,
        description,
        categoryId,
        condition,
        price: Number(price),
        location,
        images,
      })
      toast.add({ title: "Listing updated!", type: "success" })
      router.push("/dashboard/seller/listings")
    } catch (err) {
      toast.add({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Skeleton className="h-80 rounded-2xl" />

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Edit Listing</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="e-title">Title</Label>
            <Input
              id="e-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="e-cat">Category</Label>
              <select
                id="e-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="e-cond">Condition</Label>
              <select
                id="e-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ListingCondition)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="e-price">Price (BDT ৳)</Label>
              <Input
                id="e-price"
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="e-loc">Location</Label>
              <Input
                id="e-loc"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="e-desc">Description</Label>
            <Textarea
              id="e-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="e-img">Images (comma-separated URLs)</Label>
            <Input
              id="e-img"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={saving} className="bg-purple-gradient text-white">
            {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
