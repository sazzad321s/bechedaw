import { redirect } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  TrendingUp,
  User,
} from "lucide-react"

import { DashboardShell } from "@/components/dashboard-shell"
import { normalizeRole } from "@/lib/roles"
import { requireUser } from "@/lib/session"

const navItems = [
  { href: "/dashboard/seller", label: "Overview", icon: <LayoutDashboard className="size-4" /> },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: <Store className="size-4" /> },
  {
    href: "/dashboard/seller/listings/create",
    label: "Create Listing",
    icon: <PlusCircle className="size-4" />,
  },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: <TrendingUp className="size-4" /> },
  {
    href: "/dashboard/seller/purchases",
    label: "My Purchases",
    icon: <ShoppingBag className="size-4" />,
  },
  { href: "/dashboard/seller/profile", label: "Store Profile", icon: <User className="size-4" /> },
]

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireUser()
  const role = normalizeRole(session.user.role)

  if (role !== "seller" && role !== "admin") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell title="Seller Dashboard" roleLabel="Seller Portal" navItems={navItems}>
      {children}
    </DashboardShell>
  )
}
