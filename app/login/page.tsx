"use client"

import * as React from "react"
import { Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2, LogIn, ShoppingBag } from "lucide-react"

import { GoogleIcon } from "@/components/google-icon"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirect") || "/dashboard"
  const blocked = searchParams.get("blocked") === "1"

  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [googleLoading, setGoogleLoading] = React.useState(false)

  async function handleGoogleSignIn() {
    setGoogleLoading(true)
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      })
      if (error) {
        toast.add({
          title: "Google sign in failed",
          description: error.message || "Google OAuth is not configured.",
          type: "error",
        })
        setGoogleLoading(false)
      }
    } catch (err) {
      toast.add({
        title: "Google sign in error",
        description: err instanceof Error ? err.message : "Could not sign in with Google",
        type: "error",
      })
      setGoogleLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      })

      if (error) {
        toast.add({
          title: "Sign in failed",
          description: error.message || "Invalid email or password",
          type: "error",
        })
        return
      }

      toast.add({ title: "Welcome back!", type: "success" })
      router.push(redirectTo)
      router.refresh()
    } catch (err) {
      toast.add({
        title: "Sign in error",
        description: err instanceof Error ? err.message : "Could not sign in",
        type: "error",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="bg-purple-gradient mb-3 flex size-12 items-center justify-center rounded-2xl text-white shadow-md">
          <ShoppingBag className="size-6" />
        </div>
        <h1 className="font-display text-2xl font-bold">Sign in to Bechedaw.com</h1>
        <p className="text-sm text-muted-foreground">
          Access your buyer, seller, or admin dashboard
        </p>
      </div>

      {blocked && (
        <div className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          Your account has been suspended. Please contact Bechedaw.com support.
        </div>
      )}

      <Card className="border-border/80 shadow-lg">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Enter your email and password below</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <Button
              type="submit"
              disabled={loading || googleLoading}
              className="bg-purple-gradient w-full text-white"
            >
              {loading ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <LogIn className="mr-2 size-4" />
              )}
              Sign In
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
            onClick={handleGoogleSignIn}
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
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  )
}
