import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { MongoClient, ObjectId } from "mongodb"
import {
  LayoutDashboard,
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
  let role = normalizeRole(session.user.role)

  if (role === "user") {
    const cookieStore = await cookies()
    const signupRole = cookieStore.get("bechedaw_signup_role")?.value
    if (signupRole === "seller" && process.env.BETTER_AUTH_DB_URI) {
      const client = new MongoClient(process.env.BETTER_AUTH_DB_URI)
      try {
        await client.connect()
        const db = client.db(process.env.DB_NAME || "bechedaw")
        await db.collection("user").updateOne(
          { _id: new ObjectId(session.user.id), role: { $in: ["user", "customer"] } },
          { $set: { role: "seller", sellerStatus: "pending", updatedAt: new Date() } }
        )
        role = "seller"
      } finally {
        await client.close()
      }
    }
  }

  if (role !== "seller" && role !== "admin") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell title="Seller Dashboard" roleLabel="Seller Portal" navItems={navItems}>
      {children}
    </DashboardShell>
  )
}
