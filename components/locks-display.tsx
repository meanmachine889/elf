"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, TrendingUp, Unlock, Lock } from "lucide-react"

const ETHLockerABI = [
  "function withdraw(uint256 _lockId) external",
  "function locks(uint256) external view returns (address owner, address token, uint256 shares, uint256 unlockTimestamp, uint256 targetPrice, bytes32 priceFeedId, bool withdrawn)",
  "function lockIdCounter() external view returns (uint256)",
]

const NFT_ABI = ["function ownerOf(uint256 tokenId) external view returns (address)"]

const ETHLOCKER_ADDRESS = "0xE30AD6Eb1156c521d4896B246B74797a73b0E742"
const NFT_ADDRESS = "0x08E7Be00DD2fEd84944968716F2D1BFB732bfe86"

interface LockData {
  id: number
  owner: string
  token: string
  shares: string
  unlockTimestamp: number
  targetPrice: string
  withdrawn: boolean
}

interface LocksDisplayProps {
  ethersLoaded: boolean
  walletAddress: string
  onSuccess: () => void
  onError: (error: string) => void
}

export function LocksDisplay({ ethersLoaded, walletAddress, onSuccess, onError }: LocksDisplayProps) {
  const [userLocks, setUserLocks] = useState<LockData[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchUserLocks()
  }, [walletAddress, ethersLoaded])

  const fetchUserLocks = async () => {
    if (!walletAddress || !window.ethereum || !ethersLoaded) return

    try {
      setLoading(true)
      const provider = new window.ethers.providers.Web3Provider(window.ethereum)
      const contract = new window.ethers.Contract(ETHLOCKER_ADDRESS, ETHLockerABI, provider)
      const nftContract = new window.ethers.Contract(NFT_ADDRESS, NFT_ABI, provider)

      const lockCounter = await contract.lockIdCounter()
      const locks: LockData[] = []

      for (let i = 1; i <= lockCounter.toNumber(); i++) {
        try {
          const owner = await nftContract.ownerOf(i)
          if (owner.toLowerCase() === walletAddress.toLowerCase()) {
            const lockDetails = await contract.locks(i)
            locks.push({
              id: i,
              owner: lockDetails.owner,
              token: lockDetails.token,
              shares: lockDetails.shares.toString(),
              unlockTimestamp: lockDetails.unlockTimestamp.toNumber(),
              targetPrice: lockDetails.targetPrice.toString(),
              withdrawn: lockDetails.withdrawn,
            })
          }
        } catch (err) {
          continue
        }
      }

      setUserLocks(locks)
    } catch (err: any) {
      onError("Failed to fetch locks: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  const withdrawLock = async (lockId: number) => {
    if (!window.ethereum || !ethersLoaded) return

    try {
      setLoading(true)

      const provider = new window.ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const contract = new window.ethers.Contract(ETHLOCKER_ADDRESS, ETHLockerABI, signer)

      const tx = await contract.withdraw(lockId)
      await tx.wait()

      await fetchUserLocks()
      onSuccess()
    } catch (err: any) {
      onError("Withdrawal failed: " + (err.reason || err.message))
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString()
  }

  const isUnlocked = (timestamp: number) => {
    return Date.now() >= timestamp * 1000
  }

  if (loading && userLocks.length === 0) {
    return (
      <Card className="p-12 text-center fade-in border border-border">
        <div className="inline-block w-8 h-8 border-4 border-foreground border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-muted-foreground text-sm">Loading locks...</p>
      </Card>
    )
  }

  if (userLocks.length === 0) {
    return (
      <Card className="p-12 text-center fade-in border border-border">
        <div className="flex justify-center mb-6">
          <Lock className="w-12 h-12 text-foreground" />
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">No locks found</h3>
        <p className="text-muted-foreground text-sm">Create your first lock to get started</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-foreground mb-6">My Locks</h2>
      {userLocks.map((lock, index) => (
        <Card key={lock.id} className="p-6 fade-in border border-border" style={{ animationDelay: `${index * 50}ms` }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Lock #{lock.id}</h3>
              <p className="text-sm text-muted-foreground">Shares: {lock.shares}</p>
            </div>
            <div className="flex gap-2">
              {lock.withdrawn ? (
                <span className="px-3 py-1 border border-green-500 text-green-500 rounded-md text-xs font-medium">
                  Withdrawn
                </span>
              ) : isUnlocked(lock.unlockTimestamp) ? (
                <span className="px-3 py-1 border border-yellow-500 text-yellow-500 rounded-md text-xs font-medium">
                  Unlocked
                </span>
              ) : (
                <span className="px-3 py-1 border border-red-500 text-red-500 rounded-md text-xs font-medium">
                  Locked
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center gap-3 p-3 border border-border rounded-lg">
              <Clock className="w-5 h-5 text-foreground flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Unlock Time</p>
                <p className="text-sm font-medium text-foreground truncate">{formatDate(lock.unlockTimestamp)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 border border-border rounded-lg">
              <TrendingUp className="w-5 h-5 text-foreground flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Target Price</p>
                <p className="text-sm font-medium text-foreground">${lock.targetPrice}</p>
              </div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground mb-4 break-all">Token: {lock.token}</div>

          {!lock.withdrawn && (
            <Button
              onClick={() => withdrawLock(lock.id)}
              disabled={loading}
              className="w-full gap-2 bg-foreground text-background hover:bg-foreground/90"
            >
              <Unlock className="w-4 h-4" />
              {loading ? "Withdrawing..." : "Withdraw"}
            </Button>
          )}
        </Card>
      ))}
    </div>
  )
}
