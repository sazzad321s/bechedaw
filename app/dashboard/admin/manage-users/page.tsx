"use client"

import * as React from "react"
import { Search, ShieldBan, ShieldCheck, Store } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import {
  adminFetchUsers,
  adminPromoteUserToSeller,
  adminToggleUserBan,
} from "@/lib/api/marketplace"
import type { UserProfile } from "@/types/marketplace"

export default function AdminManageUsersPage() {
  const [users, setUsers] = React.useState<UserProfile[]>([])
  const [search, setSearch] = React.useState("")
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback((q = "") => {
    setLoading(true)
    adminFetchUsers({ search: q })
      .then(setUsers)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleToggleBan(user: UserProfile) {
    try {
      await adminToggleUserBan(user._id, !user.isBanned)
      toast.add({
        title: user.isBanned ? "User unbanned" : "User banned",
        type: "success",
      })
      load(search)
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  async function handlePromote(user: UserProfile) {
    try {
      await adminPromoteUserToSeller(user._id)
      toast.add({ title: `${user.name} promoted to approved seller`, type: "success" })
      load(search)
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Manage Users</CardTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            load(search)
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="h-9 pl-9"
            />
          </div>
          <Button type="submit" size="sm" variant="outline">
            Search
          </Button>
        </form>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-56 rounded-xl" />
        ) : users.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No users found.</p>
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge variant="secondary" className="capitalize">
                      {u.role}
                    </Badge>
                    {u.sellerStatus && (
                      <Badge variant="outline" className="capitalize">
                        Seller: {u.sellerStatus}
                      </Badge>
                    )}
                    {u.isBanned && <Badge variant="destructive">Banned</Badge>}
                  </div>
                </div>

                {u.role !== "admin" && (
                  <div className="flex flex-wrap gap-2">
                    {u.role === "user" && (
                      <Button size="sm" variant="outline" onClick={() => handlePromote(u)}>
                        <Store className="mr-1.5 size-3.5" /> Promote to Seller
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant={u.isBanned ? "outline" : "destructive"}
                      onClick={() => handleToggleBan(u)}
                    >
                      {u.isBanned ? (
                        <>
                          <ShieldCheck className="mr-1.5 size-3.5" /> Unban
                        </>
                      ) : (
                        <>
                          <ShieldBan className="mr-1.5 size-3.5" /> Ban
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
