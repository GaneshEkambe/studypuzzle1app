import Groq from "groq-sdk"

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export interface QuizItem {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface FlashcardItem {
  front: string
  back: string
}

export type GeneratedContent =
  | { mode: "quiz"; items: QuizItem[] }
  | { mode: "flashcard"; items: FlashcardItem[] }

export async function generateQuizOrFlashcard(
  notes: string,
  mode: "quiz" | "flashcard",
  count: number = 10
): Promise<GeneratedContent> {
  const quizSystemPrompt = `You are a JSON-only API. You MUST respond with a single valid JSON object and nothing else.
No explanations, no markdown, no code blocks — only raw JSON.

Generate exactly ${count} multiple-choice quiz questions based on the provided notes.

The output MUST be this exact JSON shape:
{
  "items": [
    {
      "question": "<question text>",
      "options": ["A. <option>", "B. <option>", "C. <option>", "D. <option>"],
      "correctIndex": <0-3 integer>,
      "explanation": "<brief explanation of the correct answer>"
    }
  ]
}

Rules:
- Exactly ${count} items in the array.
- All 4 options must be plausible, with only one correct answer.
- correctIndex is the 0-based index of the correct option in the options array.
- Questions must be uniquely diverse, covering different parts of the notes.
- Do NOT add any text outside the JSON object.`

  const flashcardSystemPrompt = `You are a JSON-only API. You MUST respond with a single valid JSON object and nothing else.
No explanations, no markdown, no code blocks — only raw JSON.

Generate exactly ${count} high-quality flashcards based on the provided notes.

The output MUST be this exact JSON shape:
{
  "items": [
    {
      "front": "<clear, concise question or term>",
      "back": "<thorough but concise answer or definition>"
    }
  ]
}

Rules:
- Exactly ${count} items in the array.
- Front should be a focused question or key term.
- Back should be the complete, self-contained answer.
- Cover a diverse range of concepts from the notes.
- Do NOT add any text outside the JSON object.`

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.7,
    max_tokens: 4096,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: mode === "quiz" ? quizSystemPrompt : flashcardSystemPrompt,
      },
      {
        role: "user",
        content: `Here are the notes to base the ${mode === "quiz" ? "quiz questions" : "flashcards"} on:\n\n${notes}`,
      },
    ],
  })

  const raw = response.choices[0]?.message?.content
  if (!raw) throw new Error("Groq returned an empty response.")

  const parsed = JSON.parse(raw)

  if (!Array.isArray(parsed.items) || parsed.items.length === 0) {
    throw new Error("Groq returned an invalid structure: missing 'items' array.")
  }

  if (mode === "quiz") {
    return { mode: "quiz", items: parsed.items as QuizItem[] }
  } else {
    return { mode: "flashcard", items: parsed.items as FlashcardItem[] }
  }
}
