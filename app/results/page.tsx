"use client"

import { useSearchParams } from "next/navigation"
import { useMemo } from "react"
import { ScoreCircle } from "@/components/ScoreCircle"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Home, RefreshCcw, XCircle } from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/ThemeToggle"

interface ReviewItem {
  question: string
  answer: string
  explanation: string
  correct: boolean
  selected: string | null
}

export default function ResultsPage() {
  const searchParams = useSearchParams()

  const reviews: ReviewItem[] = useMemo(() => {
    const raw = searchParams.get("data")
    if (!raw) return []
    try {
      return JSON.parse(decodeURIComponent(raw)) as ReviewItem[]
    } catch {
      return []
    }
  }, [searchParams])

  const score = reviews.filter((r) => r.correct).length
  const total = reviews.length || 10

  const message =
    score >= total * 0.9
      ? "Excellent! 🎉"
      : score >= total * 0.7
      ? "Great Job! 💪"
      : score >= total * 0.5
      ? "Good Effort! 📚"
      : "Keep Practicing! 🔄"

  if (!reviews.length) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="text-xl font-medium text-muted-foreground">No result data found.</p>
        <Link href="/">
          <Button className="rounded-xl px-8 h-12">Go back home</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-3xl mx-auto w-full">
        {/* Top Header */}
        <header className="flex justify-between items-center mb-12">
          <Link href="/">
            <Button variant="outline" className="rounded-xl border-2 gap-2 h-11 px-6">
              <Home className="w-4 h-4" />
              Home
            </Button>
          </Link>
          <ThemeToggle />
        </header>

        {/* Score Section */}
        <section className="text-center mb-16">
          <ScoreCircle score={score} total={total} />
          <h2 className="text-3xl font-bold mt-8 tracking-tight">{message}</h2>
          <p className="text-muted-foreground mt-2">
            You answered {score} out of {total} questions correctly.
          </p>
        </section>

        {/* Review List */}
        <section className="space-y-5 mb-16">
          {reviews.map((review, i) => (
            <div key={i} className="flex gap-4 items-start p-4 rounded-2xl border border-border/50 bg-card">
              <div className="mt-0.5 shrink-0">
                {review.correct ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                ) : (
                  <XCircle className="w-6 h-6 text-destructive" />
                )}
              </div>
              <div className="space-y-2 flex-1 min-w-0">
                <p className="text-base font-medium leading-snug">{review.question}</p>

                {!review.correct && review.selected && (
                  <p className="text-sm text-destructive">
                    Your answer: <span className="font-medium">{review.selected}</span>
                  </p>
                )}

                <div className="bg-muted/50 rounded-xl p-3 border border-border/40">
                  <p className="text-sm">
                    <span className="text-muted-foreground font-semibold uppercase tracking-tight mr-2">
                      Review:
                    </span>
                    correct answer is{" "}
                    <span className="font-bold underline decoration-primary/30 underline-offset-4">
                      {review.answer}
                    </span>
                  </p>
                  {review.explanation && (
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {review.explanation}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Footer Actions */}
        <footer className="flex justify-center pb-12">
          <Link href="/">
            <Button className="rounded-2xl px-12 h-16 text-lg font-bold shadow-xl hover:scale-105 transition-all gap-3 bg-foreground text-background hover:bg-foreground/90">
              <RefreshCcw className="w-5 h-5" />
              Retry Quiz
            </Button>
          </Link>
        </footer>
      </div>
    </div>
  )
}
