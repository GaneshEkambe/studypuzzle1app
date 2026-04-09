"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useState, useMemo } from "react"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { QuizQuestion } from "@/components/QuizQuestion"
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/ThemeToggle"
import type { QuizItem } from "@/lib/ai"

export default function QuizPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const questions: QuizItem[] = useMemo(() => {
    const raw = searchParams.get("data")
    if (!raw) return []
    try {
      return JSON.parse(decodeURIComponent(raw)) as QuizItem[]
    } catch {
      return []
    }
  }, [searchParams])

  const totalSteps = questions.length || 10
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})

  const currentQuestion = questions[currentIndex]
  const progress = ((currentIndex + 1) / totalSteps) * 100

  function handleSelect(option: string) {
    setAnswers((prev) => ({ ...prev, [currentIndex]: option }))
  }

  function handleFinish() {
    const results = questions.map((q, i) => {
      const selected = answers[i]
      const correctOption = q.options[q.correctIndex]
      return {
        question: q.question,
        answer: correctOption,
        explanation: q.explanation,
        correct: selected === correctOption,
        selected: selected ?? null,
      }
    })
    const encoded = encodeURIComponent(JSON.stringify(results))
    router.push(`/results?data=${encoded}`)
  }

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="text-xl font-medium text-muted-foreground">No quiz data found.</p>
        <Link href="/">
          <Button className="rounded-xl px-8 h-12">Go back home</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-12 gap-4">
          <div className="flex-1 max-w-xl">
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">
                {currentIndex + 1}/{totalSteps}
              </span>
              <span className="text-sm font-medium">Progress bar</span>
            </div>
            <Progress value={progress} className="h-3 rounded-full border border-border" />
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/flashcard?data=${encodeURIComponent(
                JSON.stringify(
                  questions.map((q) => ({ front: q.question, back: q.options[q.correctIndex] }))
                )
              )}`}
            >
              <Button variant="outline" size="sm" className="rounded-full border-2 gap-2">
                <RefreshCw className="w-4 h-4" />
                <span>switch flash</span>
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Question Area */}
        <div className="flex-1 flex items-center justify-center py-12">
          <QuizQuestion
            question={`Q${currentIndex + 1}. ${currentQuestion.question}`}
            options={currentQuestion.options}
            selectedOption={answers[currentIndex]}
            onSelectOption={handleSelect}
          />
        </div>

        {/* Footer Navigation */}
        <footer className="flex items-center justify-between py-8">
          <Button
            variant="ghost"
            className="rounded-xl border-2 px-8 h-12 gap-2"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </Button>

          {currentIndex === totalSteps - 1 ? (
            <Button
              className="rounded-xl px-12 h-12 font-bold text-lg"
              onClick={handleFinish}
            >
              Finish Quiz
            </Button>
          ) : (
            <Button
              variant="outline"
              className="rounded-xl border-2 px-8 h-12 gap-2"
              onClick={() => setCurrentIndex((i) => Math.min(totalSteps - 1, i + 1))}
            >
              Next
              <ChevronRight className="w-5 h-5" />
            </Button>
          )}
        </footer>
      </div>
    </div>
  )
}
