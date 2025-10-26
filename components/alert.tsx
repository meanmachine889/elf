import { AlertCircle, CheckCircle } from "lucide-react"

interface AlertNotificationProps {
  type: "error" | "success"
  message: string
}

export function AlertNotification({ type, message }: AlertNotificationProps) {
  const isError = type === "error"

  return (
    <div
      className={`mb-6 p-4 rounded-lg border flex items-start gap-3 fade-in ${
        isError ? "bg-background border-red-500 text-red-500" : "bg-background border-green-500 text-green-500"
      }`}
    >
      {isError ? (
        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
      ) : (
        <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
      )}
      <p className="text-sm">{message}</p>
    </div>
  )
}
