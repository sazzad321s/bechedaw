export type ListingCondition = "new" | "like-new" | "used" | "refurbished"
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active"
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded"
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded"
export type SellerStatus = "" | "pending" | "approved" | "rejected"

export interface Category {
  _id: string
  name: string
  description: string
  image: string
  isActive: boolean
  listingCount?: number
  createdAt: string
}

export interface ListingReview {
  _id: string
  rating: number
  comment: string
  createdAt: string
  reviewerName?: string
  reviewerImage?: string
}

export interface Listing {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  categoryName?: string
  condition: ListingCondition
  location: string
  sellerId: string
  sellerName?: string
  sellerBusinessName?: string
  sellerEmail?: string
  sellerImage?: string
  sellerJoinedAt?: string
  status: ListingStatus
  isFeatured: boolean
  views: number
  orderCount?: number
  createdAt: string
  updatedAt?: string
  reviews?: ListingReview[]
}

export interface PaginationMeta {
  page: number
  limit: number
  totalResults: number
  totalPages: number
}

export interface Order {
  _id: string
  buyerId: string
  sellerId: string
  listingId: string
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: {
    fullName: string
    phone: string
    address: string
    city: string
  }
  listingSnapshot: {
    title: string
    price: number
    image: string
    condition?: string
    location?: string
  }
  buyerName?: string
  buyerEmail?: string
  sellerName?: string
  sellerEmail?: string
  sellerPhone?: string
  hasReview?: boolean
  payment?: PaymentRecord | null
  review?: {
    _id: string
    rating: number
    comment: string
    createdAt: string
  } | null
  createdAt: string
  updatedAt?: string
}

export interface PaymentRecord {
  _id: string
  orderId: string
  transactionId?: string
  stripeSessionId?: string
  amount: number
  currency: string
  method: string
  status: "pending" | "paid" | "failed" | "refunded"
  buyerName?: string
  buyerEmail?: string
  sellerName?: string
  listingTitle?: string
  createdAt: string
}

export interface SellerApplication {
  _id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: "pending" | "approved" | "rejected"
  reviewedBy?: string | null
  reviewedAt?: string | null
  createdAt: string
  applicantName?: string
  applicantEmail?: string
  applicantImage?: string
}

export interface MarketplaceNotification {
  _id: string
  userId: string
  title: string
  message: string
  type: "info" | "success" | "warning"
  link?: string
  isRead: boolean
  createdAt: string
}

export interface UserProfile {
  _id: string
  name: string
  email: string
  profileImage?: string
  image?: string
  phone?: string
  address?: string
  role: "admin" | "seller" | "user"
  sellerStatus?: SellerStatus
  businessName?: string
  businessDescription?: string
  isBanned?: boolean
  createdAt?: string
}
