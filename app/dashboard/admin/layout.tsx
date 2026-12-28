import { redirect } from "next/navigation"
import {
  CreditCard,
  Layers,
  LayoutDashboard,
  MessageSquareWarning,
  Package,
  ShoppingBag,
  Store,
  User,
  Users,
} from "lucide-react"

import { DashboardShell } from "@/components/dashboard-shell"
import { normalizeRole } from "@/lib/roles"
import { requireUser } from "@/lib/session"

const navItems = [
  { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard className="size-4" /> },
  {
    href: "/dashboard/admin/manage-users",
    label: "Manage Users",
    icon: <Users className="size-4" />,
  },
  {
    href: "/dashboard/admin/manage-sellers",
    label: "Manage Sellers",
    icon: <Store className="size-4" />,
  },
  {
    href: "/dashboard/admin/manage-listings",
    label: "Manage Listings",
    icon: <ShoppingBag className="size-4" />,
  },
  {
    href: "/dashboard/admin/manage-categories",
    label: "Categories",
    icon: <Layers className="size-4" />,
  },
  {
    href: "/dashboard/admin/manage-orders",
    label: "Manage Orders",
    icon: <Package className="size-4" />,
  },
  {
    href: "/dashboard/admin/transactions",
    label: "Transactions",
    icon: <CreditCard className="size-4" />,
  },
  {
    href: "/dashboard/admin/manage-reviews",
    label: "Manage Reviews",
    icon: <MessageSquareWarning className="size-4" />,
  },
  { href: "/dashboard/admin/profile", label: "Profile", icon: <User className="size-4" /> },
]

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireUser()
  if (normalizeRole(session.user.role) !== "admin") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell title="Admin Dashboard" roleLabel="Administrator" navItems={navItems}>
      {children}
    </DashboardShell>
  )
}
