"use client"

import * as React from "react"
import { Mail, MapPin, Phone, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

export default function ContactPage() {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [message, setMessage] = React.useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    toast.add({
      title: "Message sent!",
      description: "Our Bechedaw.com support team will get back to you shortly.",
      type: "success",
    })
    setName("")
    setEmail("")
    setMessage("")
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 space-y-2 text-center">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">Support</p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Contact Bechedaw.com</h1>
        <p className="text-muted-foreground">
          Questions about an order, seller verification, or platform terms? Reach out anytime.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          <Card className="border-border/80">
            <CardContent className="space-y-5 p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 text-primary" />
                <div>
                  <p className="font-semibold">Office</p>
                  <p className="text-sm text-muted-foreground">
                    Road 11, Banani, Dhaka 1213, Bangladesh
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-5 text-primary" />
                <div>
                  <p className="font-semibold">Email</p>
                  <p className="text-sm text-muted-foreground">support@bechedaw.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-5 text-primary" />
                <div>
                  <p className="font-semibold">Phone</p>
                  <p className="text-sm text-muted-foreground">+880 1700-000000</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader>
              <CardTitle className="text-base">Marketplace Terms</CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-relaxed text-muted-foreground">
              All sellers must provide accurate product descriptions and valid NID verification.
              Payments are processed securely via Stripe, and buyers may review orders once
              delivered.
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/80 md:col-span-3">
          <CardHeader>
            <CardTitle className="font-display text-xl">Send us a message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="contact-name">Your Name</Label>
                <Input
                  id="contact-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact-email">Email Address</Label>
                <Input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact-msg">Message</Label>
                <Textarea
                  id="contact-msg"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                />
              </div>
              <Button type="submit" className="bg-purple-gradient text-white">
                <Send className="mr-2 size-4" /> Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
