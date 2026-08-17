import { Sparkle } from "lucide-react"
import { cn } from "@/lib/utils"

/** MAGICA wordmark with the signature four-point sparkle. */
export function Wordmark({
  className,
  sparkleClassName,
}: {
  className?: string
  sparkleClassName?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Sparkle
        className={cn("size-[1.1em] shrink-0 fill-accent text-accent", sparkleClassName)}
        aria-hidden="true"
      />
      <span className="font-serif font-semibold tracking-[0.14em]">MAGICA</span>
    </span>
  )
}

/**
 * Decorative field of four-point sparkles that twinkle out of phase.
 * Purely ornamental — hidden from assistive tech.
 */
export function SparkleField({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} aria-hidden="true">
      <Sparkle
        className="twinkle absolute left-[8%] top-[14%] size-4 fill-accent text-accent"
        style={{ animationDelay: "0s" }}
      />
      <Sparkle
        className="twinkle absolute right-[12%] top-[22%] size-6 fill-accent text-accent"
        style={{ animationDelay: "1.2s" }}
      />
      <Sparkle
        className="twinkle absolute right-[20%] bottom-[18%] size-3 fill-accent text-accent"
        style={{ animationDelay: "2.4s" }}
      />
      <Sparkle
        className="twinkle absolute left-[16%] bottom-[24%] size-5 fill-accent/80 text-accent"
        style={{ animationDelay: "0.6s" }}
      />
    </div>
  )
}
