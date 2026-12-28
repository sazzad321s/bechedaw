import {
  Heart,
  LayoutDashboard,
  MessageSquare,
  Package,
  Sparkles,
  User,
} from "lucide-react"

import { DashboardShell } from "@/components/dashboard-shell"
import { requireUser } from "@/lib/session"

const navItems = [
  { href: "/dashboard/user", label: "Overview", icon: <LayoutDashboard className="size-4" /> },
  { href: "/dashboard/user/orders", label: "My Orders", icon: <Package className="size-4" /> },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: <Heart className="size-4" /> },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: <MessageSquare className="size-4" /> },
  { href: "/become-seller", label: "Become a Seller", icon: <Sparkles className="size-4" /> },
  { href: "/dashboard/user/profile", label: "Profile Settings", icon: <User className="size-4" /> },
]

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireUser()

  return (
    <DashboardShell title="Buyer Dashboard" roleLabel="Buyer Account" navItems={navItems}>
      {children}
    </DashboardShell>
  )
}
