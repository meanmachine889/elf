import { Lock } from "lucide-react"

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center fade-in">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <Lock className="w-12 h-12 text-foreground animate-pulse" />
        </div>
        <p className="text-base font-medium text-foreground">Loading ETHLocker...</p>
      </div>
    </div>
  )
}
