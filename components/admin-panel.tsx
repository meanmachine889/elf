"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle } from "lucide-react"

const ETHLockerABI = ["function setTokenSupport(address _token, bytes32 _priceFeedId, address _aToken) external"]

const ETHLOCKER_ADDRESS = "0xE30AD6Eb1156c521d4896B246B74797a73b0E742"

interface AdminPanelProps {
  ethersLoaded: boolean
  onSuccess: () => void
  onError: (error: string) => void
}

export function AdminPanel({ ethersLoaded, onSuccess, onError }: AdminPanelProps) {
  const [supportToken, setSupportToken] = useState("")
  const [priceFeedId, setPriceFeedId] = useState("")
  const [aTokenAddress, setATokenAddress] = useState("")
  const [loading, setLoading] = useState(false)

  const addTokenSupport = async () => {
    if (!ethersLoaded) {
      onError("Please wait for the library to load")
      return
    }

    if (!window.ethereum || !supportToken || !priceFeedId || !aTokenAddress) {
      onError("Please fill all fields")
      return
    }

    try {
      setLoading(true)

      const provider = new window.ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const contract = new window.ethers.Contract(ETHLOCKER_ADDRESS, ETHLockerABI, signer)

      const tx = await contract.setTokenSupport(supportToken, priceFeedId, aTokenAddress)
      await tx.wait()

      setSupportToken("")
      setPriceFeedId("")
      setATokenAddress("")

      onSuccess()
    } catch (err: any) {
      onError("Failed to add token support: " + (err.reason || err.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6 fade-in border border-border">
      <h2 className="text-2xl font-semibold mb-6 text-foreground">Admin - Add Token Support</h2>

      <div className="mb-6 p-4 border border-yellow-500 rounded-lg flex items-start gap-3 bg-background">
        <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-yellow-500">Only the contract owner can add token support</p>
      </div>

      <div className="space-y-6">
        <div>
          <Label htmlFor="support-token" className="text-sm font-medium text-foreground">
            Token Address
          </Label>
          <Input
            id="support-token"
            type="text"
            value={supportToken}
            onChange={(e) => setSupportToken(e.target.value)}
            placeholder="0x..."
            className="mt-2 bg-background border-border text-foreground placeholder:text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground mt-2">The ERC20 token address to support</p>
        </div>

        <div>
          <Label htmlFor="price-feed" className="text-sm font-medium text-foreground">
            Pyth Price Feed ID
          </Label>
          <Input
            id="price-feed"
            type="text"
            value={priceFeedId}
            onChange={(e) => setPriceFeedId(e.target.value)}
            placeholder="0x..."
            className="mt-2 bg-background border-border text-foreground placeholder:text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground mt-2">The Pyth Network price feed ID (bytes32)</p>
        </div>

        <div>
          <Label htmlFor="atoken" className="text-sm font-medium text-foreground">
            Aave aToken Address
          </Label>
          <Input
            id="atoken"
            type="text"
            value={aTokenAddress}
            onChange={(e) => setATokenAddress(e.target.value)}
            placeholder="0x..."
            className="mt-2 bg-background border-border text-foreground placeholder:text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground mt-2">The corresponding Aave aToken address</p>
        </div>

        <Button
          onClick={addTokenSupport}
          disabled={loading}
          className="w-full bg-foreground text-background hover:bg-foreground/90"
        >
          {loading ? "Adding Token Support..." : "Add Token Support"}
        </Button>
      </div>
    </Card>
  )
}
