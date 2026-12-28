"use client"

import * as React from "react"
import { Loader2, Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { fetchMyProfile, updateMyProfile } from "@/lib/api/marketplace"

export default function SellerProfilePage() {
  const [name, setName] = React.useState("")
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [profileImage, setProfileImage] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    fetchMyProfile()
      .then((u) => {
        setName(u.name || "")
        setBusinessName(u.businessName || "")
        setBusinessDescription(u.businessDescription || "")
        setPhone(u.phone || "")
        setAddress(u.address || "")
        setProfileImage(u.profileImage || u.image || "")
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await updateMyProfile({
        name,
        businessName,
        businessDescription,
        phone,
        address,
        profileImage,
      })
      toast.add({ title: "Seller profile updated!", type: "success" })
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

  if (loading) return <Skeleton className="h-72 rounded-2xl" />

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Store &amp; Profile Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="s-name">Owner Name</Label>
            <Input id="s-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-biz">Business / Store Name</Label>
            <Input
              id="s-biz"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-desc">Business Description</Label>
            <Textarea
              id="s-desc"
              rows={3}
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-phone">Contact Phone</Label>
              <Input id="s-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-addr">Location / Address</Label>
              <Input id="s-addr" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-img">Profile Image URL</Label>
            <Input
              id="s-img"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={saving} className="bg-purple-gradient text-white">
            {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
            Save Profile
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
