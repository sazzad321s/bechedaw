"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  X,
} from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { authClient, useSession } from "@/lib/auth-client"
import { getDashboardPath, getProfilePath, normalizeRole } from "@/lib/roles"
import { cn, getInitials } from "@/lib/utils"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
]

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const { data: session, isPending } = useSession()

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & {
        role?: string
        sellerStatus?: string
      })
    | undefined

  const role = normalizeRole(user?.role)

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = searchQuery.trim()
    setMenuOpen(false)
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings")
  }

  async function handleSignOut() {
    await authClient.signOut()
    setMenuOpen(false)
    router.push("/")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="bg-purple-gradient flex size-9 items-center justify-center rounded-xl text-white shadow-sm">
            <ShoppingBag className="size-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            Bechedaw<span className="text-purple-gradient">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <form
          onSubmit={handleSearchSubmit}
          className="hidden max-w-xs flex-1 items-center md:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search phones, furniture, books..."
              className="h-9 rounded-full bg-muted/60 pl-9 pr-4 text-sm"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-sm font-medium shadow-xs transition hover:border-primary/40">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "User"}
                    width={28}
                    height={28}
                    className="size-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="bg-purple-gradient flex size-7 items-center justify-center rounded-full text-xs font-semibold text-white">
                    {getInitials(user.name || user.email || "U")}
                  </div>
                )}
                <span className="hidden max-w-[110px] truncate sm:inline">
                  {user.name || "Account"}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push(getDashboardPath(role))}>
                  <LayoutDashboard className="mr-2 size-4" />
                  Dashboard
                </DropdownMenuItem>
                {role === "seller" && (
                  <DropdownMenuItem onClick={() => router.push("/dashboard/seller/listings")}>
                    <Store className="mr-2 size-4" />
                    My Listings
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() =>
                    router.push(
                      role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"
                    )
                  }
                >
                  <Package className="mr-2 size-4" />
                  My Orders
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/dashboard/user/wishlist")}>
                  <Heart className="mr-2 size-4" />
                  Wishlist
                </DropdownMenuItem>
                {role === "user" && (
                  <DropdownMenuItem onClick={() => router.push("/become-seller")}>
                    <Sparkles className="mr-2 size-4" />
                    Become a Seller
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => router.push(getProfilePath(role))}>
                  <User className="mr-2 size-4" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                  <LogOut className="mr-2 size-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" size="sm" onClick={() => router.push("/login")}>
                Login
              </Button>
              <Button
                size="sm"
                className="bg-purple-gradient rounded-full text-white hover:opacity-95"
                onClick={() => router.push("/register")}
              >
                Register
              </Button>
            </div>
          )}

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex size-9 items-center justify-center rounded-lg border lg:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t bg-background px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search listings..."
                className="pl-9"
              />
            </div>
          </form>
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  pathname === item.href
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <div className="mt-3 flex gap-2 border-t pt-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setMenuOpen(false)
                    router.push("/login")
                  }}
                >
                  Login
                </Button>
                <Button
                  className="bg-purple-gradient flex-1 text-white"
                  onClick={() => {
                    setMenuOpen(false)
                    router.push("/register")
                  }}
                >
                  Register
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
