"use client"

import { useRef, useState, useTransition } from "react"
import { ArrowRight, FileText, Loader2, Upload, X } from "lucide-react"
import { Sidebar } from "@/components/Sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ThemeToggle } from "@/components/ThemeToggle"
import { generateContent } from "@/app/actions"
import { cn } from "@/lib/utils"

type Mode = "quiz" | "flashcard"

export default function HomePage() {
  const [notes, setNotes] = useState("")
  const [mode, setMode] = useState<Mode>("quiz")
  const [file, setFile] = useState<File | null>(null)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0]
    if (!picked) return
    const ext = picked.name.split(".").pop()?.toLowerCase()
    if (!["pdf", "docx", "txt"].includes(ext ?? "")) {
      setError("Unsupported file type. Please use .txt, .pdf, or .docx")
      return
    }
    setError(null)
    setFile(picked)
    setNotes("") // clear textarea when file selected
  }

  function clearFile() {
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const hasText = notes.trim().length >= 20
    const hasFile = !!file

    if (!hasText && !hasFile) {
      setError("Please paste notes (min 20 chars) or upload a .pdf / .docx / .txt file.")
      return
    }

    const fd = new FormData()
    fd.set("mode", mode)
    if (hasFile) {
      fd.set("file", file!)
    } else {
      fd.set("notes", notes)
    }

    startTransition(async () => {
      try {
        await generateContent(fd)
      } catch (err: unknown) {
        // Next.js redirect throws internally — suppress those
        if (
          err instanceof Error &&
          !err.message.includes("NEXT_REDIRECT")
        ) {
          setError(err.message || "Something went wrong. Please try again.")
        }
      }
    })
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar — hidden on mobile */}
      <Sidebar className="hidden md:flex" />

      <main className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto">
        <div className="flex justify-end mb-4">
          <ThemeToggle />
        </div>

        <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col items-center justify-center">
          <header className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-3 italic">
              Quizzy AI
            </h1>
            <p className="text-xl text-muted-foreground">Learn any topic with fun</p>
          </header>

          <Card className="w-full max-w-2xl border-2 shadow-sm rounded-3xl overflow-hidden">
            <CardContent className="p-8 md:p-12 space-y-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="flex flex-col md:flex-row gap-8">

                  {/* ── Notes / File input area ── */}
                  <div className="flex-1 flex flex-col gap-3">
                    {/* Textarea */}
                    <Textarea
                      name="notes"
                      value={notes}
                      disabled={!!file || isPending}
                      onChange={(e) => {
                        setNotes(e.target.value)
                        setError(null)
                      }}
                      placeholder="Drop your notes here or paste text…"
                      className="min-h-[160px] resize-none rounded-2xl border-2 bg-muted/30 placeholder:text-muted-foreground text-sm leading-relaxed focus-visible:ring-1 disabled:opacity-50"
                    />

                    {/* File chip / upload button */}
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.txt"
                        className="hidden"
                        onChange={handleFileChange}
                      />

                      {file ? (
                        <div className="flex items-center gap-2 flex-1 text-sm bg-muted rounded-xl px-4 py-2.5 border-2 border-border">
                          <FileText className="w-4 h-4 shrink-0 text-muted-foreground" />
                          <span className="truncate flex-1 text-foreground font-medium">
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={clearFile}
                            className="hover:text-destructive transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          className="rounded-xl border-2 gap-2 flex-1 h-10"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="w-4 h-4" />
                          Upload file
                        </Button>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground px-1">
                      Accepts .pdf · .docx · .txt
                    </p>
                  </div>

                  {/* ── Controls ── */}
                  <div className="flex flex-col gap-4 w-full md:w-48 shrink-0">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase px-1">
                        Quiz Size
                      </label>
                      <div className="h-12 rounded-xl border-2 flex items-center justify-center bg-muted/30 text-sm font-medium text-muted-foreground select-none">
                        10 Questions
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase px-1">
                        Mode
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          disabled={isPending}
                          variant={mode === "quiz" ? "default" : "outline"}
                          className={cn(
                            "h-12 rounded-xl border-2 font-medium",
                            mode === "quiz" && "border-primary"
                          )}
                          onClick={() => setMode("quiz")}
                        >
                          Quiz
                        </Button>
                        <Button
                          type="button"
                          disabled={isPending}
                          variant={mode === "flashcard" ? "default" : "outline"}
                          className={cn(
                            "h-12 rounded-xl border-2 font-medium",
                            mode === "flashcard" && "border-primary"
                          )}
                          onClick={() => setMode("flashcard")}
                        >
                          Card
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <p className="text-sm text-destructive text-center px-4 py-2 bg-destructive/10 rounded-xl border border-destructive/20">
                    {error}
                  </p>
                )}

                {/* Generate button */}
                <div className="flex flex-col items-center gap-3 pt-2">
                  <Button
                    type="submit"
                    size="icon"
                    disabled={isPending}
                    className="w-16 h-16 rounded-full shadow-lg hover:scale-105 transition-transform disabled:opacity-60 disabled:scale-100"
                  >
                    {isPending ? (
                      <Loader2 className="w-7 h-7 animate-spin" />
                    ) : (
                      <ArrowRight className="w-8 h-8" />
                    )}
                  </Button>

                  {isPending && (
                    <p className="text-sm text-muted-foreground animate-pulse">
                      Generating your {mode === "quiz" ? "quiz" : "flashcards"} with AI…
                    </p>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
