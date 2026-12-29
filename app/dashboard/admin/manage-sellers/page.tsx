"use client"

import * as React from "react"
import { CheckCircle2, ExternalLink, Store, XCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import {
  adminFetchSellerApplications,
  adminFetchUsers,
  adminReviewSellerApplication,
  adminUpdateSellerStatus,
} from "@/lib/api/marketplace"
import type { SellerApplication, UserProfile } from "@/types/marketplace"

export default function AdminManageSellersPage() {
  const [sellers, setSellers] = React.useState<UserProfile[]>([])
  const [applications, setApplications] = React.useState<SellerApplication[]>([])
  const [statusFilter, setStatusFilter] = React.useState("")
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback((status = "") => {
    setLoading(true)
    Promise.all([
      adminFetchUsers({ role: "seller", sellerStatus: status }),
      adminFetchSellerApplications(status),
    ])
      .then(([sellerList, appList]) => {
        setSellers(sellerList)
        setApplications(appList)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    load(statusFilter)
  }, [load, statusFilter])

  async function handleSellerStatus(userId: string, status: "approved" | "rejected") {
    try {
      await adminUpdateSellerStatus(userId, status)
      toast.add({ title: `Seller ${status}`, type: "success" })
      load(statusFilter)
    } catch (err) {
      toast.add({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  async function handleReviewApp(id: string, status: "approved" | "rejected") {
    try {
      await adminReviewSellerApplication(id, status)
      toast.add({ title: `Application ${status}`, type: "success" })
      load(statusFilter)
    } catch (err) {
      toast.add({
        title: "Review failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">Sellers &amp; Applications</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <Tabs defaultValue="accounts">
        <TabsList>
          <TabsTrigger value="accounts">
            Seller Accounts ({sellers.length})
          </TabsTrigger>
          <TabsTrigger value="applications">
            Seller Applications ({applications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Store className="size-4 text-primary" /> Registered Seller Accounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-56 rounded-xl" />
              ) : sellers.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No seller accounts found.
                </p>
              ) : (
                <div className="space-y-3">
                  {sellers.map((s) => (
                    <div
                      key={s._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold">
                          {s.businessName || s.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {s.name} • {s.email}
                        </p>
                        <Badge
                          variant={
                            s.sellerStatus === "approved"
                              ? "default"
                              : s.sellerStatus === "rejected"
                                ? "destructive"
                                : "secondary"
                          }
                          className="mt-1 capitalize"
                        >
                          {s.sellerStatus || "pending"}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {s.sellerStatus !== "approved" && (
                          <Button
                            size="sm"
                            className="bg-purple-gradient text-white"
                            onClick={() => handleSellerStatus(s._id, "approved")}
                          >
                            <CheckCircle2 className="mr-1.5 size-3.5" /> Approve Seller
                          </Button>
                        )}
                        {s.sellerStatus !== "rejected" && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleSellerStatus(s._id, "rejected")}
                          >
                            <XCircle className="mr-1.5 size-3.5" /> Reject
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Buyer-to-Seller Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-56 rounded-xl" />
              ) : applications.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No seller applications found.
                </p>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold">{app.businessName}</p>
                        <p className="text-xs text-muted-foreground">
                          Applicant: {app.applicantName} ({app.applicantEmail})
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {app.businessDescription}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <Badge
                            variant={
                              app.status === "approved"
                                ? "default"
                                : app.status === "rejected"
                                  ? "destructive"
                                  : "secondary"
                            }
                            className="capitalize"
                          >
                            {app.status}
                          </Badge>
                          {app.nidOrDocument && (
                            <a
                              href={app.nidOrDocument}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                              View NID/Document <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {app.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-purple-gradient text-white"
                            onClick={() => handleReviewApp(app._id, "approved")}
                          >
                            <CheckCircle2 className="mr-1.5 size-3.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReviewApp(app._id, "rejected")}
                          >
                            <XCircle className="mr-1.5 size-3.5" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
