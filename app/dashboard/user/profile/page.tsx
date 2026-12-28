"use client"

import * as React from "react"
import { Loader2, Save, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { fetchMyProfile, updateMyProfile } from "@/lib/api/marketplace"
import { uploadImageFile } from "@/lib/upload-image"

export default function UserProfilePage() {
  const [name, setName] = React.useState("")
  const [profileImage, setProfileImage] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)

  React.useEffect(() => {
    fetchMyProfile()
      .then((u) => {
        setName(u.name || "")
        setProfileImage(u.profileImage || u.image || "")
        setPhone(u.phone || "")
        setAddress(u.address || "")
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImageFile(file)
      setProfileImage(url)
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
    setSaving(true)
    try {
      await updateMyProfile({ name, profileImage, phone, address })
      toast.add({ title: "Profile updated!", type: "success" })
    } catch (err) {
      toast.add({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Skeleton className="h-72 rounded-2xl" />

  return (
    <Card className="max-w-2xl border-border/80">
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="prof-name">Full Name</Label>
            <Input
              id="prof-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-img">Profile Image URL</Label>
            <div className="flex gap-2">
              <Input
                id="prof-img"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm hover:bg-muted">
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                <span>Upload</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-phone">Phone Number</Label>
            <Input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 17..."
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-address">Default Address</Label>
            <Input
              id="prof-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, Road, Area, City"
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
