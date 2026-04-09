"use server"

import { redirect } from "next/navigation"
import { generateQuizOrFlashcard } from "@/lib/ai"

export async function generateContent(formData: FormData) {
  const mode = formData.get("mode") as "quiz" | "flashcard"
  let notes = formData.get("notes") as string

  // --- Handle file upload ---
  const file = formData.get("file") as File | null

  if (file && file.size > 0) {
    const name = file.name.toLowerCase()
    const buffer = Buffer.from(await file.arrayBuffer())

    if (name.endsWith(".txt")) {
      notes = buffer.toString("utf-8")
    } else if (name.endsWith(".pdf")) {
      const { extractTextFromPdf } = await import("@/lib/extractPdf")
      notes = await extractTextFromPdf(buffer.buffer as ArrayBuffer)
    } else if (name.endsWith(".docx")) {
      const mammoth = (await import("mammoth")).default
      const result = await mammoth.extractRawText({ buffer })
      notes = result.value
    } else {
      throw new Error("Unsupported file type. Use .pdf, .docx, or .txt")
    }
  }

  if (!notes || notes.trim().length < 20) {
    throw new Error("Please provide at least 20 characters of notes.")
  }

  if (mode !== "quiz" && mode !== "flashcard") {
    throw new Error("Invalid mode.")
  }

  const result = await generateQuizOrFlashcard(notes.trim(), mode, 10)
  const encoded = encodeURIComponent(JSON.stringify(result.items))

  if (mode === "quiz") {
    redirect(`/quiz?data=${encoded}`)
  } else {
    redirect(`/flashcard?data=${encoded}`)
  }
}
