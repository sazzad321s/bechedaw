"use client"

import * as React from "react"
import Link from "next/link"
import { Bot, Loader2, Send, Sparkles, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { chatWithAssistant } from "@/lib/api/marketplace"
import type { Listing } from "@/types/marketplace"

interface ChatMessage {
  role: "user" | "assistant"
  text: string
  listings?: Listing[]
}

const SAMPLE_PROMPTS = [
  "I need a used iPhone under 60,000 BDT in Dhaka",
  "Show me ergonomic office chairs",
  "How does Stripe payment & delivery work?",
]

export function AiAssistantWidget() {
  const [open, setOpen] = React.useState(false)
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I'm Bechedaw Assistant. Tell me what you're looking for (budget, condition, or city) and I'll find real approved listings for you.",
    },
  ])

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    setMessages((prev) => [...prev, { role: "user", text: trimmed }])
    setInput("")
    setLoading(true)

    try {
      const res = await chatWithAssistant(trimmed)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.reply,
          listings: res.recommendedListings,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I'm having trouble connecting right now. Please try browsing the Listings page or ask again in a moment.",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {open ? (
        <div className="animate-page-enter flex h-[500px] w-[350px] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl sm:w-[390px]">
          <div className="bg-purple-gradient flex items-center justify-between px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-white/15">
                <Bot className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">Bechedaw Assistant</p>
                <p className="text-[11px] text-white/80">AI Shopping Helper</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close Assistant"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 hover:bg-white/15"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col gap-2 ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-purple-gradient text-white"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.listings && msg.listings.length > 0 && (
                  <div className="grid w-full gap-2">
                    {msg.listings.slice(0, 3).map((item) => (
                      <Link
                        key={item._id}
                        href={`/listings/${item._id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border bg-background p-2.5 text-xs transition hover:border-primary/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{item.title}</p>
                          <p className="text-muted-foreground">
                            {item.condition} • {item.location}
                          </p>
                        </div>
                        <span className="shrink-0 font-bold text-primary">
                          ৳{Number(item.price).toLocaleString()}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin text-primary" />
                Searching verified listings...
              </div>
            )}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {SAMPLE_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="rounded-full border bg-muted/50 px-3 py-1 text-left text-[11px] text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage(input)
            }}
            className="flex items-center gap-2 border-t p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Bechedaw Assistant..."
              className="h-9 text-sm"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              className="bg-purple-gradient size-9 shrink-0 text-white"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          className="bg-purple-gradient animate-soft-glow h-12 gap-2 rounded-full px-5 text-white transition-transform duration-300 hover:scale-105 active:scale-95"
        >
          <Sparkles className="size-4 animate-pulse" />
          <span className="font-medium">Bechedaw AI</span>
        </Button>
      )}
    </div>
  )
}
