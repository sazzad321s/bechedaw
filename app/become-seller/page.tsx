"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2, Clock, Loader2, ShieldAlert, Store, Upload } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { useSession } from "@/lib/auth-client"
import {
  fetchMySellerApplication,
  submitSellerApplication,
} from "@/lib/api/marketplace"
import { uploadImageFile } from "@/lib/upload-image"
import type { SellerApplication } from "@/types/marketplace"

export default function BecomeSellerPage() {
  const { data: session, isPending } = useSession()
  const [application, setApplication] = React.useState<SellerApplication | null>(null)
  const [loadingApp, setLoadingApp] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)

  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [nidOrDocument, setNidOrDocument] = React.useState("")

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & { role?: string; sellerStatus?: string })
    | undefined

  React.useEffect(() => {
    if (!session?.user) return
    setLoadingApp(true)
    fetchMySellerApplication()
      .then(setApplication)
      .catch(() => {})
      .finally(() => setLoadingApp(false))
  }, [session?.user])

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImageFile(file)
      setNidOrDocument(url)
      toast.add({ title: "Document uploaded", type: "success" })
    } catch (err) {
      toast.add({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Could not upload image",
        type: "error",
      })
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const created = await submitSellerApplication({
        businessName,
        businessDescription,
        nidOrDocument,
      })
      setApplication(created)
      toast.add({
        title: "Application submitted!",
        description: "An admin will review your seller application shortly.",
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Submission failed",
        description: err instanceof Error ? err.message : "Could not submit application",
        type: "error",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (isPending || loadingApp) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Loader2 className="mx-auto size-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Store className="mx-auto mb-4 size-12 text-primary" />
        <h1 className="font-display text-3xl font-bold">Start Selling on Bechedaw.com</h1>
        <p className="mt-2 text-muted-foreground">
          Create a new seller account or sign in as a buyer to submit your seller verification
          application.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/register">
            <Button className="bg-purple-gradient text-white">Register as Seller</Button>
          </Link>
          <Link href="/login?redirect=/become-seller">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card className="border-emerald-500/30 text-center">
          <CardContent className="space-y-4 p-8">
            <CheckCircle2 className="mx-auto size-12 text-emerald-500" />
            <h1 className="font-display text-2xl font-bold">You Are an Approved Seller!</h1>
            <p className="text-sm text-muted-foreground">
              Your seller account is active. You can create and manage listings from your Seller
              Dashboard.
            </p>
            <Link href="/dashboard/seller">
              <Button className="bg-purple-gradient text-white">Go to Seller Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-2 text-center">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Seller Verification
        </p>
        <h1 className="font-display text-3xl font-bold">Become a Verified Seller</h1>
        <p className="text-sm text-muted-foreground">
          Submit your business details and NID/document for admin review.
        </p>
      </div>

      {application && (
        <Card className="mb-6 border-primary/30 bg-muted/30">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {application.status === "pending" ? (
                  <Clock className="size-4 text-amber-500" />
                ) : application.status === "approved" ? (
                  <CheckCircle2 className="size-4 text-emerald-500" />
                ) : (
                  <ShieldAlert className="size-4 text-destructive" />
                )}
                <p className="font-semibold">{application.businessName}</p>
              </div>
              <p className="text-xs text-muted-foreground">{application.businessDescription}</p>
            </div>
            <Badge
              variant={
                application.status === "approved"
                  ? "default"
                  : application.status === "rejected"
                    ? "destructive"
                    : "secondary"
              }
              className="capitalize"
            >
              {application.status}
            </Badge>
          </CardContent>
        </Card>
      )}

      {(!application || application.status === "rejected") && (
        <Card className="border-border/80">
          <CardHeader>
            <CardTitle>Seller Application Form</CardTitle>
            <CardDescription>
              Once approved by an admin, your account will unlock seller listing tools.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="businessName">Business / Store Name</Label>
                <Input
                  id="businessName"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Dhaka Tech Hub"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="businessDesc">Business Description</Label>
                <Textarea
                  id="businessDesc"
                  required
                  rows={4}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Describe what you plan to sell on Bechedaw.com..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nidDoc">NID / Verification Document URL or Upload</Label>
                <div className="flex gap-2">
                  <Input
                    id="nidDoc"
                    required
                    value={nidOrDocument}
                    onChange={(e) => setNidOrDocument(e.target.value)}
                    placeholder="https://... or upload image"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm font-medium hover:bg-muted">
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Upload className="size-4" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-purple-gradient w-full text-white"
              >
                {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                Submit Seller Application
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
