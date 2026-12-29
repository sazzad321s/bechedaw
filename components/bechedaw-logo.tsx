import * as React from "react"
import { cn } from "@/lib/utils"

export function BechedawLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-10 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bechedawGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5b21b6" />
          <stop offset="50%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#c026d3" />
        </linearGradient>
        <linearGradient id="bechedawShine" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#f3e8ff" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#bechedawGrad)" />
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="13"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      {/* Stylized shopping bag & price tag */}
      <path
        d="M17 18V15C17 11.134 20.134 8 24 8C27.866 8 31 11.134 31 15V18"
        stroke="url(#bechedawShine)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M12.5 18.5C12.5 17.119 13.619 16 15 16H33C34.381 16 35.5 17.119 35.5 18.5L37 35.5C37.12 37.38 35.63 39 33.75 39H14.25C12.37 39 10.88 37.38 11 35.5L12.5 18.5Z"
        fill="url(#bechedawShine)"
      />
      {/* Bold 'B' monogram inside bag */}
      <path
        d="M20 22.5H25.2C27.1 22.5 28.4 23.5 28.4 25.1C28.4 26.2 27.7 27 26.7 27.3C28 27.6 28.9 28.6 28.9 29.9C28.9 31.8 27.4 33 25.3 33H20V22.5ZM22.4 26.5H24.9C25.7 26.5 26.2 26.1 26.2 25.4C26.2 24.8 25.7 24.4 24.9 24.4H22.4V26.5ZM22.4 31.1H25.1C26 31.1 26.6 30.6 26.6 29.8C26.6 29 26 28.5 25.1 28.5H22.4V31.1Z"
        fill="#6d28d9"
      />
      {/* Sparkle accent */}
      <path
        d="M36.5 9L37.4 11.6L40 12.5L37.4 13.4L36.5 16L35.6 13.4L33 12.5L35.6 11.6L36.5 9Z"
        fill="#fde68a"
      />
    </svg>
  )
}
