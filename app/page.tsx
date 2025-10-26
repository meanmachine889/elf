"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { WalletPrompt } from "@/components/wallet-prompt"
import { TabNavigation } from "@/components/tab-navigation"
import { CreateLockForm } from "@/components/create-lock-form"
import { LocksDisplay } from "@/components/locks-display"
import { AdminPanel } from "@/components/admin-panel"
import { AlertNotification } from "@/components/alert"
import { LoadingScreen } from "@/components/loading-screen"

export default function App() {
  const [ethersLoaded, setEthersLoaded] = useState(false)
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [activeTab, setActiveTab] = useState("create")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    const loadEthers = () => {
      const script = document.createElement("script")
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/ethers/5.7.2/ethers.umd.min.js"
      script.async = true
      script.onload = () => {
        setEthersLoaded(true)
      }
      script.onerror = () => {
        setError("Failed to load ethers.js library")
      }
      document.body.appendChild(script)
    }

    if (!window.ethers) {
      loadEthers()
    } else {
      setEthersLoaded(true)
    }
  }, [])

  const connectWallet = async () => {
    if (!ethersLoaded) {
      setError("Please wait for the library to load")
      return
    }

    if (typeof window.ethereum === "undefined") {
      setError("Please install MetaMask to use this dApp")
      return
    }

    try {
      setIsConnecting(true)
      setError("")
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      })
      setWalletAddress(accounts[0])

      const provider = new window.ethers.providers.Web3Provider(window.ethereum)
      const contract = new window.ethers.Contract(
        "0xE30AD6Eb1156c521d4896B246B74797a73b0E742",
        ["function owner() external view returns (address)"],
        provider,
      )
      const owner = await contract.owner()
      setIsOwner(owner.toLowerCase() === accounts[0].toLowerCase())

      setSuccess("Wallet connected successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (err: any) {
      setError("Failed to connect wallet: " + err.message)
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setWalletAddress(null)
    setIsOwner(false)
    setActiveTab("create")
    setSuccess("Wallet disconnected")
    setTimeout(() => setSuccess(""), 3000)
  }

  if (!ethersLoaded) {
    return <LoadingScreen />
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        walletAddress={walletAddress}
        isConnecting={isConnecting}
        onConnect={connectWallet}
        onDisconnect={disconnectWallet}
      />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {error && <AlertNotification type="error" message={error} />}
        {success && <AlertNotification type="success" message={success} />}

        {!walletAddress ? (
          <WalletPrompt onConnect={connectWallet} isConnecting={isConnecting} />
        ) : (
          <>
            <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} isOwner={isOwner} />

            <div className="mt-8">
              {activeTab === "create" && (
                <CreateLockForm
                  ethersLoaded={ethersLoaded}
                  walletAddress={walletAddress}
                  onSuccess={() => setSuccess("Lock created successfully!")}
                  onError={(err) => setError(err)}
                />
              )}
              {activeTab === "view" && (
                <LocksDisplay
                  ethersLoaded={ethersLoaded}
                  walletAddress={walletAddress}
                  onSuccess={() => setSuccess("Withdrawal successful!")}
                  onError={(err) => setError(err)}
                />
              )}
              {activeTab === "admin" && isOwner && (
                <AdminPanel
                  ethersLoaded={ethersLoaded}
                  onSuccess={() => setSuccess("Token support added successfully!")}
                  onError={(err) => setError(err)}
                />
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
