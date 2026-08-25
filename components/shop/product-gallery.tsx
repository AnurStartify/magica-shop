"use client"

import { useRef, useState } from "react"
import Image from "next/image"

import { ProductFrame } from "./product-frame"
import { cn } from "@/lib/utils"

/**
 * Product gallery in the signature arch.
 *
 * Built for N images, but the catalogue currently stores a single `image_url`
 * per product, so with one image it renders as a plain frame — no thumbnail
 * strip, no dots, nothing implying shots that do not exist. Add more images and
 * it becomes a swipeable, snap-scrolling carousel with no further changes.
 *
 * EVERY slide goes through ProductFrame, including the multi-image path.
 * Previously only the single-image branch did, so the component's own promise —
 * that the gallery and the tile that led here show the product at the same
 * scale inside the same shape — held only while every product had exactly one
 * photograph. It was a trap laid for the exact event this project is waiting
 * for: the client supplying more photography.
 *
 * Nothing is drawn over the picture and there is no coloured ground behind it.
 * The arch belongs to collection tiles alone; here the photograph is simply
 * given a hairline and left to do its job, which is also what makes the
 * gallery survive whatever the client's real photography turns out to be.
 */
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const shots = images.filter(Boolean)
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const multiple = shots.length > 1

  function onScroll() {
    const el = trackRef.current
    if (!el) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i !== active) setActive(i)
  }

  function goTo(i: number) {
    const el = trackRef.current
    if (!el) return
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" })
    setActive(i)
  }

  const frameProps = {
    shape: "plain" as const,
    mat: "none" as const,
    tint: "bg-card",
    edge: "border-border",
    ratio: "aspect-[4/5]",
    sizes: "(max-width: 767px) 100vw, 50vw",
  }

  return (
    <div>
      {/* data-fly-source: where the add-to-bag flight takes off from. */}
      <div className="relative" data-fly-source>
        {multiple ? (
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {shots.map((src, i) => (
              <div key={src} className="w-full shrink-0 snap-center">
                <ProductFrame
                  {...frameProps}
                  src={src}
                  alt={i === 0 ? alt : `${alt} — ${i + 1}`}
                  priority={i === 0}
                  className="shadow-[0_26px_54px_-28px_rgba(23,27,46,0.42)]"
                />
              </div>
            ))}
          </div>
        ) : (
          <ProductFrame
            {...frameProps}
            src={shots[0]}
            alt={alt}
            priority
            className="shadow-[0_26px_54px_-28px_rgba(23,27,46,0.42)]"
          />
        )}
      </div>

      {multiple && (
        <>
          {/* Dots — the primary indicator on a phone. */}
          <div className="mt-3 flex justify-center gap-2 md:hidden">
            {shots.map((src, i) => (
              <button
                key={src}
                onClick={() => goTo(i)}
                aria-label={`${i + 1} / ${shots.length}`}
                aria-current={i === active}
                className="grid h-11 w-6 place-items-center"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all",
                    i === active ? "w-5 bg-accent" : "w-1.5 bg-border",
                  )}
                />
              </button>
            ))}
          </div>

          {/* Thumbnails from tablet up, where there is room for them. Miniature
              arches, so the strip reads as small copies of the same object. */}
          <div className="mt-4 hidden gap-3 md:flex">
            {shots.map((src, i) => (
              <button
                key={src}
                onClick={() => goTo(i)}
                aria-label={`${i + 1} / ${shots.length}`}
                className={cn(
                  "plain relative size-16 shrink-0 overflow-hidden border bg-card transition-colors",
                  i === active ? "border-accent" : "border-border hover:border-accent/50",
                )}
              >
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
