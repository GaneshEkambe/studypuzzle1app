import { Skeleton } from "@/components/ui/skeleton"
import { Loader2 } from "lucide-react"

export default function LoadingPage() {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="max-w-md w-full p-8 text-center space-y-6">
        <div className="relative flex justify-center">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
        </div>
        
        <div className="space-y-3">
          <h2 className="text-2xl font-bold tracking-tight">Generating your session...</h2>
          <p className="text-muted-foreground animate-pulse">Our AI is crafting custom questions for you.</p>
        </div>

        <div className="space-y-4 pt-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-3xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
