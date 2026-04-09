"use client"

import { useSearchParams } from "next/navigation"
import { useState, useMemo } from "react"
import { Flashcard } from "@/components/Flashcard"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/ThemeToggle"
import type { FlashcardItem } from "@/lib/ai"

export default function FlashcardPage() {
  const searchParams = useSearchParams()

  const cards: FlashcardItem[] = useMemo(() => {
    const raw = searchParams.get("data")
    if (!raw) return []
    try {
      return JSON.parse(decodeURIComponent(raw)) as FlashcardItem[]
    } catch {
      return []
    }
  }, [searchParams])

  const [activeIndex, setActiveIndex] = useState(0)
  const total = cards.length || 0

  if (!cards.length) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="text-xl font-medium text-muted-foreground">No flashcard data found.</p>
        <Link href="/">
          <Button className="rounded-xl px-8 h-12">Go back home</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        {/* Top Navigation */}
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-1 md:gap-2 overflow-x-auto pb-2 no-scrollbar">
            {cards.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={cn(
                  "w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-xl font-bold transition-all border-2 shrink-0",
                  activeIndex === i
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-transparent hover:border-muted"
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/quiz?data=${encodeURIComponent(
                JSON.stringify(
                  cards.map((c) => ({
                    question: c.front,
                    options: ["A. —", "B. —", "C. —", "D. —"],
                    correctIndex: 0,
                    explanation: c.back,
                  }))
                )
              )}`}
            >
              <Button variant="outline" size="sm" className="rounded-full border-2 gap-2 whitespace-nowrap">
                <RefreshCw className="w-4 h-4" />
                <span>switch quiz</span>
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Central Flashcard */}
        <div className="flex-1 flex items-center justify-center py-8">
          <Flashcard
            key={activeIndex}
            front={cards[activeIndex].front}
            back={cards[activeIndex].back}
          />
        </div>

        {/* Progress indicator */}
        <p className="text-center text-sm text-muted-foreground mb-2">
          {activeIndex + 1} / {total}
        </p>

        {/* Bottom Navigation */}
        <footer className="flex items-center justify-between py-8">
          <Button
            variant="ghost"
            className="rounded-xl border-2 px-8 h-12 gap-2"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft className="w-5 h-5" />
            Prev
          </Button>

          <Button
            variant="outline"
            className="rounded-xl border-2 px-8 h-12 gap-2"
            disabled={activeIndex === total - 1}
            onClick={() => setActiveIndex((i) => Math.min(total - 1, i + 1))}
          >
            Next
            <ChevronRight className="w-5 h-5" />
          </Button>
        </footer>
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  )
}
