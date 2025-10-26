"use client"
import { Lock, Wallet, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  walletAddress: string | null
  isConnecting: boolean
  onConnect: () => void
  onDisconnect: () => void
}

export function Header({ walletAddress, isConnecting, onConnect, onDisconnect }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Lock className="w-6 h-6 text-foreground" />
          <h1 className="text-2xl font-semibold text-foreground">ETHLocker</h1>
        </div>

        {!walletAddress ? (
          <Button
            onClick={onConnect}
            disabled={isConnecting}
            className="gap-2 bg-foreground text-background hover:bg-foreground/90"
          >
            <Wallet className="w-4 h-4" />
            {isConnecting ? "Connecting..." : "Connect Wallet"}
          </Button>
        ) : (
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 border border-border rounded-lg text-sm font-mono text-foreground">
              {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </div>
            <Button
              onClick={onDisconnect}
              variant="outline"
              size="sm"
              className="gap-2 border-border text-foreground hover:bg-muted bg-transparent"
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
