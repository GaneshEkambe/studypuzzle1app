"use client"

import { History, User, LayoutGrid, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

const historyItems = [
  "Quantum Computing Basics",
  "World War II Summary",
  "Photosynthesis Process",
  "React Hooks Guide",
  "Advanced Calculus",
]

export function Sidebar({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-full w-64 flex-col border-r bg-sidebar p-4", className)}>
      <div className="flex items-center gap-2 mb-8 px-2 font-semibold text-xl">
        <LayoutGrid className="w-6 h-6" />
        <span>Quizzy AI</span>
      </div>

      <div className="flex-1">
        <h2 className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          History
        </h2>
        <div className="space-y-1">
          {historyItems.map((item, i) => (
            <Button
              key={i}
              variant="ghost"
              className="w-full justify-start text-sm font-normal py-2 h-auto text-left"
            >
              <History className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">{item}</span>
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-4 border-t space-y-2">
        <Button variant="ghost" className="w-full justify-start gap-3">
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </Button>
        <div className="flex items-center gap-3 px-2 py-3 hover:bg-sidebar-accent rounded-lg cursor-pointer transition-colors">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
            <User className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Account</span>
          </div>
        </div>
      </div>
    </div>
  )
}
