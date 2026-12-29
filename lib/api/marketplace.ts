import { apiFetch, parseApiResponse, publicFetch } from "@/lib/api/client"
import type {
  Category,
  Listing,
  MarketplaceNotification,
  Order,
  PaginationMeta,
  PaymentRecord,
  SellerApplication,
  UserProfile,
} from "@/types/marketplace"

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  const res = await publicFetch(`/api/categories${includeInactive ? "?includeInactive=true" : ""}`)
  const { data } = await parseApiResponse<Category[]>(res)
  return data
}

export async function createCategory(payload: {
  name: string
  description: string
  image: string
  isActive?: boolean
}) {
  const res = await apiFetch("/api/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse<Category>(res)).data
}

export async function updateCategory(
  id: string,
  payload: Partial<{ name: string; description: string; image: string; isActive: boolean }>
) {
  const res = await apiFetch(`/api/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse<Category>(res)).data
}

export async function deleteCategory(id: string) {
  const res = await apiFetch(`/api/categories/${id}`, { method: "DELETE" })
  return parseApiResponse<null>(res)
}

export interface ListingsQuery {
  search?: string
  categoryId?: string
  condition?: string
  location?: string
  minPrice?: string
  maxPrice?: string
  sort?: string
  featured?: boolean
  page?: number
  limit?: number
}

export async function fetchListings(
  query: ListingsQuery = {}
): Promise<{ items: Listing[]; pagination: PaginationMeta }> {
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.categoryId) params.set("categoryId", query.categoryId)
  if (query.condition) params.set("condition", query.condition)
  if (query.location) params.set("location", query.location)
  if (query.minPrice) params.set("minPrice", query.minPrice)
  if (query.maxPrice) params.set("maxPrice", query.maxPrice)
  if (query.sort) params.set("sort", query.sort)
  if (query.featured) params.set("featured", "true")
  if (query.page) params.set("page", String(query.page))
  if (query.limit) params.set("limit", String(query.limit))

  const qs = params.toString()
  const res = await publicFetch(`/api/listings${qs ? `?${qs}` : ""}`)
  const parsed = await parseApiResponse<Listing[]>(res)
  return {
    items: parsed.data,
    pagination: parsed.meta ?? { page: 1, limit: 12, totalResults: parsed.data.length, totalPages: 1 },
  }
}

export async function fetchListingById(id: string, incrementView = false): Promise<Listing> {
  const res = await publicFetch(`/api/listings/${id}${incrementView ? "?view=1" : ""}`)
  return (await parseApiResponse<Listing>(res)).data
}

export async function fetchMyListings(): Promise<Listing[]> {
  const res = await apiFetch("/api/listings/my-listings")
  return (await parseApiResponse<Listing[]>(res)).data
}

export async function createListing(payload: {
  title: string
  description: string
  categoryId: string
  condition: string
  price: number
  location: string
  images: string[]
}): Promise<Listing> {
  const res = await apiFetch("/api/listings", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse<Listing>(res)).data
}

export async function updateListing(id: string, payload: Partial<Listing>): Promise<Listing> {
  const res = await apiFetch(`/api/listings/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse<Listing>(res)).data
}

export async function deleteListing(id: string) {
  const res = await apiFetch(`/api/listings/${id}`, { method: "DELETE" })
  return parseApiResponse<null>(res)
}

export async function adminFetchAllListings(query: { status?: string; search?: string } = {}) {
  const params = new URLSearchParams()
  if (query.status) params.set("status", query.status)
  if (query.search) params.set("search", query.search)
  const qs = params.toString()
  const res = await apiFetch(`/api/listings/admin/all${qs ? `?${qs}` : ""}`)
  return (await parseApiResponse<Listing[]>(res)).data
}

export async function adminUpdateListingStatus(id: string, status: "approved" | "rejected") {
  const res = await apiFetch(`/api/listings/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
  return (await parseApiResponse<Listing>(res)).data
}

export async function adminToggleListingFeature(id: string, isFeatured: boolean) {
  const res = await apiFetch(`/api/listings/${id}/feature`, {
    method: "PATCH",
    body: JSON.stringify({ isFeatured }),
  })
  return (await parseApiResponse<Listing>(res)).data
}

// Orders & Stripe Checkout
export async function createOrderAndCheckout(payload: {
  listingId: string
  shippingAddress: {
    fullName: string
    phone: string
    address: string
    city: string
  }
}): Promise<{ orderId: string; sessionId: string; checkoutUrl: string }> {
  const res = await apiFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse<{ orderId: string; sessionId: string; checkoutUrl: string }>(res)).data
}

export async function retryOrderPayment(
  orderId: string
): Promise<{ orderId: string; sessionId: string; checkoutUrl: string }> {
  const res = await apiFetch(`/api/orders/${orderId}/retry-payment`, {
    method: "POST",
  })
  return (await parseApiResponse<{ orderId: string; sessionId: string; checkoutUrl: string }>(res)).data
}

export async function verifyStripePayment(sessionId: string): Promise<{
  verified: boolean
  alreadyProcessed: boolean
  paymentStatus: string
  sessionStatus?: string
  order: Order
}> {
  const res = await apiFetch("/api/payments/verify", {
    method: "POST",
    body: JSON.stringify({ sessionId }),
  })
  return (await parseApiResponse<{
    verified: boolean
    alreadyProcessed: boolean
    paymentStatus: string
    sessionStatus?: string
    order: Order
  }>(res)).data
}

export async function fetchMyOrders(): Promise<Order[]> {
  const res = await apiFetch("/api/orders/my-orders")
  return (await parseApiResponse<Order[]>(res)).data
}

export async function fetchSellerSales(): Promise<Order[]> {
  const res = await apiFetch("/api/orders/seller-sales")
  return (await parseApiResponse<Order[]>(res)).data
}

export async function fetchOrderById(id: string): Promise<Order> {
  const res = await apiFetch(`/api/orders/${id}`)
  return (await parseApiResponse<Order>(res)).data
}

export async function updateOrderStatus(id: string, status: string): Promise<Order> {
  const res = await apiFetch(`/api/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
  return (await parseApiResponse<Order>(res)).data
}

export async function adminFetchAllOrders(query: {
  status?: string
  paymentStatus?: string
  search?: string
} = {}): Promise<Order[]> {
  const params = new URLSearchParams()
  if (query.status) params.set("status", query.status)
  if (query.paymentStatus) params.set("paymentStatus", query.paymentStatus)
  if (query.search) params.set("search", query.search)
  const qs = params.toString()
  const res = await apiFetch(`/api/orders/admin/all${qs ? `?${qs}` : ""}`)
  return (await parseApiResponse<Order[]>(res)).data
}

export async function adminFetchTransactions(): Promise<PaymentRecord[]> {
  const res = await apiFetch("/api/payments/admin/transactions")
  return (await parseApiResponse<PaymentRecord[]>(res)).data
}

// Reviews
export async function submitReview(payload: {
  orderId: string
  rating: number
  comment: string
}) {
  const res = await apiFetch("/api/reviews", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse(res)).data
}

export async function fetchMyReviews() {
  const res = await apiFetch("/api/reviews/my-reviews")
  return (
    await parseApiResponse<
      Array<{
        _id: string
        orderId: string
        listingId: string
        rating: number
        comment: string
        createdAt: string
        listingTitle: string
        listingImage?: string
      }>
    >(res)
  ).data
}

export async function adminFetchReviews() {
  const res = await apiFetch("/api/reviews/admin/all")
  return (
    await parseApiResponse<
      Array<{
        _id: string
        rating: number
        comment: string
        createdAt: string
        reviewerName?: string
        reviewerEmail?: string
        listingTitle?: string
      }>
    >(res)
  ).data
}

export async function adminDeleteReview(id: string) {
  const res = await apiFetch(`/api/reviews/${id}`, { method: "DELETE" })
  return parseApiResponse(res)
}

// Wishlist & Profile & Users
export async function fetchMyProfile(): Promise<UserProfile> {
  const res = await apiFetch("/api/users/me")
  return (await parseApiResponse<UserProfile>(res)).data
}

export async function updateMyProfile(payload: Partial<UserProfile>): Promise<UserProfile> {
  const res = await apiFetch("/api/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse<UserProfile>(res)).data
}

export async function fetchWishlist(): Promise<Listing[]> {
  const res = await apiFetch("/api/users/wishlist")
  return (await parseApiResponse<Listing[]>(res)).data
}

export async function addToWishlist(listingId: string): Promise<Listing[]> {
  const res = await apiFetch(`/api/users/wishlist/${listingId}`, { method: "POST" })
  return (await parseApiResponse<Listing[]>(res)).data
}

export async function removeFromWishlist(listingId: string): Promise<Listing[]> {
  const res = await apiFetch(`/api/users/wishlist/${listingId}`, { method: "DELETE" })
  return (await parseApiResponse<Listing[]>(res)).data
}

export async function adminFetchUsers(query: {
  search?: string
  role?: string
  sellerStatus?: string
} = {}): Promise<UserProfile[]> {
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.role) params.set("role", query.role)
  if (query.sellerStatus) params.set("sellerStatus", query.sellerStatus)
  const qs = params.toString()
  const res = await apiFetch(`/api/users${qs ? `?${qs}` : ""}`)
  return (await parseApiResponse<UserProfile[]>(res)).data
}

export async function adminToggleUserBan(id: string, isBanned: boolean): Promise<UserProfile> {
  const res = await apiFetch(`/api/users/${id}/ban`, {
    method: "PATCH",
    body: JSON.stringify({ isBanned }),
  })
  return (await parseApiResponse<UserProfile>(res)).data
}

export async function adminPromoteUserToSeller(id: string): Promise<UserProfile> {
  const res = await apiFetch(`/api/users/${id}/promote-seller`, {
    method: "PATCH",
  })
  return (await parseApiResponse<UserProfile>(res)).data
}

export async function adminUpdateSellerStatus(
  id: string,
  status: "approved" | "rejected" | "pending"
): Promise<UserProfile> {
  const res = await apiFetch(`/api/users/${id}/seller-status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
  return (await parseApiResponse<UserProfile>(res)).data
}

// Seller Applications
export async function submitSellerApplication(payload: {
  businessName: string
  businessDescription: string
  nidOrDocument: string
}): Promise<SellerApplication> {
  const res = await apiFetch("/api/seller-applications", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return (await parseApiResponse<SellerApplication>(res)).data
}

export async function fetchMySellerApplication(): Promise<SellerApplication | null> {
  const res = await apiFetch("/api/seller-applications/me")
  return (await parseApiResponse<SellerApplication | null>(res)).data
}

export async function adminFetchSellerApplications(status?: string): Promise<SellerApplication[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : ""
  const res = await apiFetch(`/api/seller-applications${qs}`)
  return (await parseApiResponse<SellerApplication[]>(res)).data
}

export async function adminReviewSellerApplication(
  id: string,
  status: "approved" | "rejected"
): Promise<SellerApplication> {
  const res = await apiFetch(`/api/seller-applications/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
  return (await parseApiResponse<SellerApplication>(res)).data
}

// Notifications
export async function fetchNotifications(): Promise<{
  items: MarketplaceNotification[]
  unreadCount: number
}> {
  const res = await apiFetch("/api/notifications")
  return (
    await parseApiResponse<{
      items: MarketplaceNotification[]
      unreadCount: number
    }>(res)
  ).data
}

export async function markNotificationRead(id: string) {
  const res = await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" })
  return parseApiResponse(res)
}

export async function markAllNotificationsRead() {
  const res = await apiFetch("/api/notifications/read-all", { method: "PATCH" })
  return parseApiResponse(res)
}

// Dashboard Analytics
export async function fetchUserDashboardAnalytics() {
  const res = await apiFetch("/api/dashboard/user")
  return (
    await parseApiResponse<{
      stats: {
        totalOrders: number
        totalSpent: number
        pendingOrders: number
        deliveredOrders: number
        wishlistCount: number
      }
      recentOrders: Order[]
      recentReviews: Array<{
        _id: string
        rating: number
        comment: string
        createdAt: string
        listingTitle: string
      }>
    }>(res)
  ).data
}

export async function fetchSellerDashboardAnalytics() {
  const res = await apiFetch("/api/dashboard/seller")
  return (
    await parseApiResponse<{
      stats: {
        totalListings: number
        activeListings: number
        pendingListings: number
        soldListings: number
        totalViews: number
        totalOrders: number
        totalRevenue: number
        pendingShipments: number
      }
      monthlySales: Array<{ month: string; revenue: number; orders: number }>
      recentOrders: Order[]
    }>(res)
  ).data
}

export async function fetchAdminDashboardAnalytics() {
  const res = await apiFetch("/api/dashboard/admin")
  return (
    await parseApiResponse<{
      stats: {
        totalUsers: number
        totalSellers: number
        approvedSellers: number
        pendingSellers: number
        pendingApplications: number
        totalListings: number
        totalOrders: number
        totalRevenue: number
        paidOrders: number
      }
      listingStatusDistribution: Array<{ status: string; count: number }>
      monthlyOrders: Array<{ month: string; orders: number; revenue: number }>
      monthlyListings: Array<{ month: string; listings: number }>
      popularCategories: Array<{ name: string; count: number }>
    }>(res)
  ).data
}

// Bechedaw AI Assistant
export async function chatWithAssistant(message: string): Promise<{
  reply: string
  recommendedListings: Listing[]
}> {
  const res = await publicFetch("/api/ai-assistant/chat", {
    method: "POST",
    body: JSON.stringify({ message }),
  })
  return (await parseApiResponse<{ reply: string; recommendedListings: Listing[] }>(res)).data
}
