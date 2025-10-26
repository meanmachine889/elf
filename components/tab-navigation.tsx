"use client"
import { Button } from "@/components/ui/button"
import { Lock, Eye, Settings } from "lucide-react"

interface TabNavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
  isOwner: boolean
}

export function TabNavigation({ activeTab, onTabChange, isOwner }: TabNavigationProps) {
  return (
    <div className="flex gap-2 border-b border-border">
      <Button
        onClick={() => onTabChange("create")}
        variant={activeTab === "create" ? "default" : "ghost"}
        className={`gap-2 rounded-b-none ${
          activeTab === "create"
            ? "bg-foreground text-background hover:bg-foreground/90"
            : "text-foreground hover:bg-muted bg-transparent"
        }`}
      >
        <Lock className="w-4 h-4" />
        Create Lock
      </Button>
      <Button
        onClick={() => onTabChange("view")}
        variant={activeTab === "view" ? "default" : "ghost"}
        className={`gap-2 rounded-b-none ${
          activeTab === "view"
            ? "bg-foreground text-background hover:bg-foreground/90"
            : "text-foreground hover:bg-muted bg-transparent"
        }`}
      >
        <Eye className="w-4 h-4" />
        My Locks
      </Button>
      {isOwner && (
        <Button
          onClick={() => onTabChange("admin")}
          variant={activeTab === "admin" ? "default" : "ghost"}
          className={`gap-2 rounded-b-none ${
            activeTab === "admin"
              ? "bg-foreground text-background hover:bg-foreground/90"
              : "text-foreground hover:bg-muted bg-transparent"
          }`}
        >
          <Settings className="w-4 h-4" />
          Admin
        </Button>
      )}
    </div>
  )
}
