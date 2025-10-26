"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle } from "lucide-react"

const ETHLockerABI = [
  "function deposit(address _token, uint256 _amount, uint256 timestamp, uint256 _targetPrice) external",
  "function tokenToPriceFeed(address) external view returns (bytes32)",
]

const ERC20ABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)",
  "function decimals() external view returns (uint8)",
  "function symbol() external view returns (string)",
]

const ETHLOCKER_ADDRESS = "0xE30AD6Eb1156c521d4896B246B74797a73b0E742"

interface CreateLockFormProps {
  ethersLoaded: boolean
  walletAddress: string
  onSuccess: () => void
  onError: (error: string) => void
}

export function CreateLockForm({ ethersLoaded, walletAddress, onSuccess, onError }: CreateLockFormProps) {
  const [tokenAddress, setTokenAddress] = useState("")
  const [amount, setAmount] = useState("")
  const [unlockDate, setUnlockDate] = useState("")
  const [targetPrice, setTargetPrice] = useState("")
  const [tokenBalance, setTokenBalance] = useState("0")
  const [tokenSymbol, setTokenSymbol] = useState("")
  const [approvalNeeded, setApprovalNeeded] = useState(false)
  const [isTokenSupported, setIsTokenSupported] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const checkToken = async () => {
      if (!tokenAddress || !walletAddress || !window.ethereum || !ethersLoaded) return

      try {
        const provider = new window.ethers.providers.Web3Provider(window.ethereum)
        const lockerContract = new window.ethers.Contract(ETHLOCKER_ADDRESS, ETHLockerABI, provider)
        const tokenContract = new window.ethers.Contract(tokenAddress, ERC20ABI, provider)

        const priceFeed = await lockerContract.tokenToPriceFeed(tokenAddress)
        const isSupported = priceFeed !== "0x0000000000000000000000000000000000000000000000000000000000000000"
        setIsTokenSupported(isSupported)

        const balance = await tokenContract.balanceOf(walletAddress)
        const decimals = await tokenContract.decimals()
        const symbol = await tokenContract.symbol()
        const allowance = await tokenContract.allowance(walletAddress, ETHLOCKER_ADDRESS)

        setTokenBalance(window.ethers.utils.formatUnits(balance, decimals))
        setTokenSymbol(symbol)

        if (amount) {
          const amountWei = window.ethers.utils.parseUnits(amount, decimals)
          setApprovalNeeded(allowance.lt(amountWei))
        }
      } catch (err) {
        console.error("Error checking token:", err)
        setTokenSymbol("")
        setTokenBalance("0")
        setIsTokenSupported(false)
      }
    }

    checkToken()
  }, [tokenAddress, walletAddress, amount, ethersLoaded])

  const approveToken = async () => {
    if (!window.ethereum || !tokenAddress || !amount || !ethersLoaded) return

    try {
      setLoading(true)
      const provider = new window.ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const tokenContract = new window.ethers.Contract(tokenAddress, ERC20ABI, signer)
      const decimals = await tokenContract.decimals()
      const amountWei = window.ethers.utils.parseUnits(amount, decimals)

      const tx = await tokenContract.approve(ETHLOCKER_ADDRESS, amountWei)
      await tx.wait()
      setApprovalNeeded(false)
      onSuccess()
    } catch (err: any) {
      onError("Approval failed: " + (err.reason || err.message))
    } finally {
      setLoading(false)
    }
  }

  const createLock = async () => {
    if (!ethersLoaded) {
      onError("Please wait for the library to load")
      return
    }

    if (!window.ethereum || !tokenAddress || !amount || !unlockDate || !targetPrice) {
      onError("Please fill all fields")
      return
    }

    if (!isTokenSupported) {
      onError("This token is not supported. Please ask the contract owner to add it via the Admin panel first.")
      return
    }

    const timestamp = Math.floor(new Date(unlockDate).getTime() / 1000)
    const currentTimestamp = Math.floor(Date.now() / 1000)

    if (timestamp <= currentTimestamp) {
      onError("Unlock date must be in the future")
      return
    }

    try {
      setLoading(true)

      const provider = new window.ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const contract = new window.ethers.Contract(ETHLOCKER_ADDRESS, ETHLockerABI, signer)
      const tokenContract = new window.ethers.Contract(tokenAddress, ERC20ABI, provider)

      const decimals = await tokenContract.decimals()
      const amountWei = window.ethers.utils.parseUnits(amount, decimals)
      const balance = await tokenContract.balanceOf(walletAddress)

      if (balance.lt(amountWei)) {
        onError("Insufficient token balance")
        setLoading(false)
        return
      }

      const block = await provider.getBlock("latest")
      const blockTimestamp = block.timestamp

      if (timestamp <= blockTimestamp) {
        onError("Timestamp validation failed. Please select a time further in the future.")
        setLoading(false)
        return
      }

      const tx = await contract.deposit(tokenAddress, amountWei, timestamp, targetPrice)
      await tx.wait()

      setTokenAddress("")
      setAmount("")
      setUnlockDate("")
      setTargetPrice("")
      setTokenSymbol("")
      setTokenBalance("0")
      setIsTokenSupported(false)

      onSuccess()
    } catch (err: any) {
      onError("Failed to create lock: " + (err.reason || err.message || "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6 fade-in border border-border">
      <h2 className="text-2xl font-semibold mb-6 text-foreground">Create New Lock</h2>
      <div className="space-y-6">
        <div>
          <Label htmlFor="token" className="text-sm font-medium text-foreground">
            Token Address
          </Label>
          <Input
            id="token"
            type="text"
            value={tokenAddress}
            onChange={(e) => setTokenAddress(e.target.value)}
            placeholder="0x..."
            className="mt-2 bg-background border-border text-foreground placeholder:text-muted-foreground"
          />
          {tokenSymbol && (
            <div className="mt-3 space-y-2 slide-in-up">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>
                  Balance: {Number.parseFloat(tokenBalance).toFixed(4)} {tokenSymbol}
                </span>
              </div>
              {isTokenSupported ? (
                <div className="flex items-center gap-2 text-sm text-green-500">
                  <CheckCircle className="w-4 h-4" />
                  Token is supported
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-red-500">
                  <AlertCircle className="w-4 h-4" />
                  Token not supported - Contact admin
                </div>
              )}
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="amount" className="text-sm font-medium text-foreground">
            Amount
          </Label>
          <Input
            id="amount"
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            className="mt-2 bg-background border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div>
          <Label htmlFor="unlock-date" className="text-sm font-medium text-foreground">
            Unlock Date & Time
          </Label>
          <Input
            id="unlock-date"
            type="datetime-local"
            value={unlockDate}
            onChange={(e) => setUnlockDate(e.target.value)}
            min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
            className="mt-2 bg-background border-border text-foreground placeholder:text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground mt-2">Must be a future date and time</p>
        </div>

        <div>
          <Label htmlFor="target-price" className="text-sm font-medium text-foreground">
            Target Price (USD)
          </Label>
          <Input
            id="target-price"
            type="number"
            step="any"
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            placeholder="e.g., 2000"
            className="mt-2 bg-background border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>

        {approvalNeeded && amount && tokenAddress ? (
          <Button
            onClick={approveToken}
            disabled={loading || !isTokenSupported}
            className="w-full border border-border bg-background text-foreground hover:bg-muted"
          >
            {loading ? "Approving..." : "Approve Token First"}
          </Button>
        ) : (
          <Button
            onClick={createLock}
            disabled={loading || approvalNeeded || !isTokenSupported}
            className="w-full bg-foreground text-background hover:bg-foreground/90"
          >
            {loading ? "Creating..." : "Create Lock"}
          </Button>
        )}
      </div>
    </Card>
  )
}
