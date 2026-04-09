"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface QuizQuestionProps {
  question: string
  options: string[]
  selectedOption?: string
  onSelectOption: (option: string) => void
}

export function QuizQuestion({
  question,
  options,
  selectedOption,
  onSelectOption,
}: QuizQuestionProps) {
  const letters = ["A", "B", "C", "D"]

  return (
    <div className="space-y-6 w-full max-w-3xl mx-auto">
      <Card className="border-2 shadow-sm">
        <CardContent className="p-8 md:p-12">
          <h2 className="text-xl md:text-2xl font-medium text-center leading-relaxed">
            {question}
          </h2>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option, i) => (
          <Button
            key={i}
            variant={selectedOption === option ? "default" : "outline"}
            className={cn(
              "h-auto py-6 px-6 justify-start text-base font-normal border-2 hover:border-primary transition-all",
              selectedOption === option && "border-primary bg-primary/5 text-foreground"
            )}
            onClick={() => onSelectOption(option)}
          >
            <span className="font-bold mr-4 text-primary">{letters[i]}.</span>
            <span className="text-left">{option}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}
