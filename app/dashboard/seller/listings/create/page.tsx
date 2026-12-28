"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, PlusCircle, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { createListing, fetchCategories } from "@/lib/api/marketplace"
import { uploadImageFile } from "@/lib/upload-image"
import type { Category } from "@/types/marketplace"

export default function CreateListingPage() {
  const router = useRouter()
  const [categories, setCategories] = React.useState<Category[]>([])
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [categoryId, setCategoryId] = React.useState("")
  const [condition, setCondition] = React.useState("like-new")
  const [price, setPrice] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [imageUrl, setImageUrl] = React.useState("")
  const [uploading, setUploading] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    fetchCategories()
      .then((cats) => {
        setCategories(cats)
        if (cats[0]) setCategoryId(cats[0]._id)
      })
      .catch(() => {})
  }, [])

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImageFile(file)
      setImageUrl((prev) => (prev ? `${prev}, ${url}` : url))
      toast.add({ title: "Image uploaded", type: "success" })
    } catch (err) {
      toast.add({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      })
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const images = imageUrl
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)

    if (images.length === 0) {
      toast.add({ title: "At least one image URL is required", type: "error" })
      return
    }

    setSubmitting(true)
    try {
      await createListing({
        title,
        description,
        categoryId,
        condition,
        price: Number(price),
        location,
        images,
      })
      toast.add({
        title: "Listing submitted!",
        description: "Your listing is pending admin approval.",
        type: "success",
      })
      router.push("/dashboard/seller/listings")
    } catch (err) {
      toast.add({
        title: "Failed to create listing",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Create New Listing</CardTitle>
        <CardDescription>
          New listings start as pending and become public after admin approval.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="l-title">Title</Label>
            <Input
              id="l-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. iPhone 13 128GB Midnight"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="l-cat">Category</Label>
              <select
                id="l-cat"
                required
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
              <Label htmlFor="l-cond">Condition</Label>
              <select
                id="l-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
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
              <Label htmlFor="l-price">Price (BDT ৳)</Label>
              <Input
                id="l-price"
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 25000"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="l-loc">Location / City</Label>
              <Input
                id="l-loc"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Dhaka"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="l-desc">Description</Label>
            <Textarea
              id="l-desc"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe condition, accessories, warranty, etc."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="l-img">Images (comma-separated URLs or upload)</Label>
            <div className="flex gap-2">
              <Input
                id="l-img"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm hover:bg-muted">
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                <span>Upload</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>
            </div>
          </div>

          <Button type="submit" disabled={submitting} className="bg-purple-gradient text-white">
            {submitting ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <PlusCircle className="mr-2 size-4" />
            )}
            Publish Listing
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
