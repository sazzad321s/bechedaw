"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, ShoppingBag, Store, Upload, UserPlus } from "lucide-react"

import { BechedawLogo } from "@/components/bechedaw-logo"
import { GoogleIcon } from "@/components/google-icon"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { uploadImageFile } from "@/lib/upload-image"

function validatePassword(pw: string): string | null {
  if (pw.length < 6) return "Password must be at least 6 characters long."
  if (!/[A-Z]/.test(pw)) return "Password must contain at least one uppercase letter."
  if (!/[a-z]/.test(pw)) return "Password must contain at least one lowercase letter."
  return null
}

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [image, setImage] = React.useState("")
  const [role, setRole] = React.useState<"user" | "seller">("user")
  const [uploading, setUploading] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [googleLoading, setGoogleLoading] = React.useState(false)

  async function handleGoogleSignUp() {
    setGoogleLoading(true)
    try {
      document.cookie = `bechedaw_signup_role=${role}; path=/; max-age=600; SameSite=Lax`
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL:
          role === "seller"
            ? "/dashboard/seller?onboarding=google-seller"
            : "/dashboard/user",
      })
      if (error) {
        toast.add({
          title: "Google sign up failed",
          description: error.message || "Google OAuth is not configured.",
          type: "error",
        })
        setGoogleLoading(false)
      }
    } catch (err) {
      toast.add({
        title: "Google sign up error",
        description: err instanceof Error ? err.message : "Could not continue with Google",
        type: "error",
      })
      setGoogleLoading(false)
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImageFile(file)
      setImage(url)
      toast.add({ title: "Profile image uploaded", type: "success" })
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
    const pwError = validatePassword(password)
    if (pwError) {
      toast.add({ title: "Invalid password", description: pwError, type: "error" })
      return
    }

    setLoading(true)
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: image.trim() || undefined,
        role,
      } as Parameters<typeof authClient.signUp.email>[0])

      if (error) {
        toast.add({
          title: "Registration failed",
          description: error.message || "Could not create account",
          type: "error",
        })
        return
      }

      toast.add({
        title: "Account created!",
        description:
          role === "seller"
            ? "Your seller account is pending admin approval."
            : "Welcome to Bechedaw.com!",
        type: "success",
      })
      window.location.assign(role === "seller" ? "/dashboard/seller" : "/dashboard/user")
    } catch (err) {
      toast.add({
        title: "Registration error",
        description: err instanceof Error ? err.message : "Could not register",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <BechedawLogo className="mb-3 size-12 shadow-md" />
        <h1 className="font-display text-2xl font-bold">Join Bechedaw.com</h1>
        <p className="text-sm text-muted-foreground">
          Create your account to buy or sell in your community
        </p>
      </div>

      <Card className="border-border/80 shadow-lg">
        <CardHeader>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>Choose whether you want to buy or sell</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium transition ${
                  role === "user"
                    ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/30"
                    : "hover:bg-muted"
                }`}
              >
                <ShoppingBag className="size-5 text-primary" />
                <span>I want to Buy</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("seller")}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium transition ${
                  role === "seller"
                    ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/30"
                    : "hover:bg-muted"
                }`}
              >
                <Store className="size-5 text-primary" />
                <span>I want to Sell</span>
              </button>
            </div>

            {role === "seller" && (
              <p className="rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
                Seller accounts start in <strong>pending</strong> status. You can sign in
                immediately, and once an admin approves your account, you can publish listings.
              </p>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="reg-name">Full Name</Label>
              <Input
                id="reg-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Email Address</Label>
              <Input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Password</Label>
              <Input
                id="reg-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-image">Profile Image URL (optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="reg-image"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://... or upload"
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
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading || googleLoading}
              className="bg-purple-gradient w-full text-white"
            >
              {loading ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 size-4" />
              )}
              Register
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground uppercase">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={loading || googleLoading}
            onClick={handleGoogleSignUp}
            className="w-full"
          >
            {googleLoading ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <GoogleIcon className="mr-2 size-4" />
            )}
            Continue with Google
          </Button>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
