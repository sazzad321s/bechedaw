export type UserRole = "admin" | "seller" | "user"

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  seller: "Seller",
  user: "Buyer",
}

export function normalizeRole(role: unknown): UserRole {
  if (role === "admin") return "admin"
  if (role === "seller") return "seller"
  return "user"
}

export function getDashboardPath(role: UserRole) {
  if (role === "admin") return "/dashboard/admin"
  if (role === "seller") return "/dashboard/seller"
  return "/dashboard/user"
}

export function getProfilePath(role: UserRole) {
  if (role === "admin") return "/dashboard/admin/profile"
  if (role === "seller") return "/dashboard/seller/profile"
  return "/dashboard/user/profile"
}
