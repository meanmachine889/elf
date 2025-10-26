"use client"
import { Wallet } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface WalletPromptProps {
  onConnect: () => void
  isConnecting: boolean
}

export function WalletPrompt({ onConnect, isConnecting }: WalletPromptProps) {
  return (
    <Card className="p-12 text-center fade-in border border-border">
      <div className="flex justify-center mb-6">
        <Wallet className="w-12 h-12 text-foreground" />
      </div>
      <h2 className="text-2xl font-semibold mb-2 text-foreground">Connect Your Wallet</h2>
      <p className="text-muted-foreground mb-8 text-sm">Connect your wallet to start using ETHLocker</p>
      <Button
        onClick={onConnect}
        disabled={isConnecting}
        size="lg"
        className="gap-2 bg-foreground text-background hover:bg-foreground/90"
      >
        <Wallet className="w-5 h-5" />
        {isConnecting ? "Connecting..." : "Connect Wallet"}
      </Button>
    </Card>
  )
}
