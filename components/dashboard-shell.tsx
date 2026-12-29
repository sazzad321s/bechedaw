"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, CheckCheck, Menu, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/api/marketplace"
import { cn } from "@/lib/utils"
import type { MarketplaceNotification } from "@/types/marketplace"

export interface DashboardNavItem {
  href: string
  label: string
  icon: React.ReactNode
}

interface DashboardShellProps {
  title: string
  roleLabel: string
  navItems: DashboardNavItem[]
  children: React.ReactNode
}

export function DashboardShell({
  title,
  roleLabel,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [notifications, setNotifications] = React.useState<MarketplaceNotification[]>([])
  const [unreadCount, setUnreadCount] = React.useState(0)

  const loadNotifications = React.useCallback(() => {
    fetchNotifications()
      .then((res) => {
        setNotifications(res.items)
        setUnreadCount(res.unreadCount)
      })
      .catch(() => {})
  }, [])

  React.useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  async function handleMarkAllRead() {
    await markAllNotificationsRead().catch(() => {})
    loadNotifications()
  }

  async function handleMarkOneRead(id: string) {
    await markNotificationRead(id).catch(() => {})
    loadNotifications()
  }

  const sidebarContent = (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="rounded-2xl bg-gradient-to-br from-violet-950 to-purple-800 p-4 text-white shadow-sm">
        <p className="text-[11px] font-semibold tracking-wider text-purple-200 uppercase">
          {roleLabel}
        </p>
        <p className="font-display text-lg font-bold">{title}</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-purple-gradient text-white shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 rounded-2xl border bg-card lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-card shadow-2xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3 right-3 rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
            >
              <X className="size-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 flex-1 space-y-6">
        <div className="flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="size-5" />
            </Button>
            <h1 className="font-display text-lg font-bold sm:text-xl">{title}</h1>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="relative inline-flex size-9 items-center justify-center rounded-xl border bg-background hover:bg-muted">
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <Badge className="bg-purple-gradient absolute -top-1.5 -right-1.5 size-5 justify-center rounded-full border-0 p-0 text-[10px] text-white">
                  {unreadCount}
                </Badge>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
              <div className="flex items-center justify-between border-b px-4 py-2.5">
                <span className="text-sm font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <CheckCheck className="size-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 divide-y overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-4 text-center text-xs text-muted-foreground">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.slice(0, 8).map((n) => (
                    <div
                      key={n._id}
                      onClick={() => handleMarkOneRead(n._id)}
                      className={cn(
                        "cursor-pointer p-3 text-xs transition hover:bg-muted/50",
                        !n.isRead && "bg-accent/40"
                      )}
                    >
                      <p className="font-semibold">{n.title}</p>
                      <p className="mt-0.5 text-muted-foreground">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="animate-page-enter">{children}</div>
      </div>
    </div>
  )
}
