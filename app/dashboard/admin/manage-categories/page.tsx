"use client"

import * as React from "react"
import { Loader2, PlusCircle, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory,
} from "@/lib/api/marketplace"
import type { Category } from "@/types/marketplace"

export default function AdminManageCategoriesPage() {
  const [categories, setCategories] = React.useState<Category[]>([])
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [image, setImage] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [creating, setCreating] = React.useState(false)

  const load = React.useCallback(() => {
    setLoading(true)
    fetchCategories(true)
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    try {
      await createCategory({ name, description, image, isActive: true })
      toast.add({ title: "Category created!", type: "success" })
      setName("")
      setDescription("")
      setImage("")
      load()
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    } finally {
      setCreating(false)
    }
  }

  async function handleToggleActive(cat: Category) {
    try {
      await updateCategory(cat._id, { isActive: !cat.isActive })
      toast.add({ title: "Category updated", type: "success" })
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
    if (!window.confirm("Delete this category?")) return
    try {
      await deleteCategory(id)
      toast.add({ title: "Category deleted", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Cannot delete category",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add New Category</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="c-name">Name</Label>
              <Input
                id="c-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Electronics"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="c-desc">Description</Label>
              <Input
                id="c-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Phones, laptops, etc."
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="c-img">Image URL</Label>
              <Input
                id="c-img"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" disabled={creating} className="bg-purple-gradient text-white">
                {creating ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <PlusCircle className="mr-2 size-4" />
                )}
                Create Category
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-48 rounded-xl" />
          ) : categories.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No categories yet.</p>
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {cat.description || "No description"} • {cat.listingCount ?? 0} active
                      listings
                    </p>
                    <Badge variant={cat.isActive ? "default" : "secondary"} className="mt-1.5">
                      {cat.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleActive(cat)}
                    >
                      {cat.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(cat._id)}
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
    </div>
  )
}
