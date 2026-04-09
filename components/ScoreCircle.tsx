"use client"

interface ScoreCircleProps {
  score: number
  total: number
}

export function ScoreCircle({ score, total }: ScoreCircleProps) {
  const percentage = (score / total) * 100
  const strokeDasharray = 2 * Math.PI * 45 // radius is 45
  const offset = strokeDasharray - (percentage / 100) * strokeDasharray

  return (
    <div className="relative flex items-center justify-center w-48 h-48 mx-auto">
      <svg className="w-full h-full transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="96"
          cy="96"
          r="45"
          fill="transparent"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted/20"
        />
        {/* Progress circle */}
        <circle
          cx="96"
          cy="96"
          r="45"
          fill="transparent"
          stroke="currentColor"
          strokeWidth="8"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-primary transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Score</span>
        <div className="flex items-baseline gap-1">
          <span className="text-5xl font-bold">{score}</span>
          <span className="text-2xl text-muted-foreground font-medium">/{total}</span>
        </div>
      </div>
    </div>
  )
}
