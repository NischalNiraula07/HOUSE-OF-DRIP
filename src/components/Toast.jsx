import { useContext } from 'react'
import { AlertContext } from '../context/AlertContext'
import './Toast.css'

export default function Toast() {
  const { alerts, dismissAlert } = useContext(AlertContext)

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return '✅'
      case 'error':
        return '❌'
      case 'warning':
        return '⚠️'
      case 'info':
        return 'ℹ️'
      default:
        return '📢'
    }
  }

  const getColors = (type) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: 'text-green-600',
        }
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: 'text-red-600',
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: 'text-yellow-600',
        }
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-800',
          icon: 'text-blue-600',
        }
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: 'text-gray-600',
        }
    }
  }

  return (
    <div className="fixed top-6 right-6 z-[9999] space-y-3 max-w-sm">
      {alerts.map((alert) => {
        const colors = getColors(alert.type)
        return (
          <div
            key={alert.id}
            className={`toast-container ${colors.bg} ${colors.border} ${colors.text} border rounded-lg p-4 shadow-lg flex items-start gap-3 animate-slideInRight`}
            role="alert"
          >
            <span className={`${colors.icon} text-xl flex-shrink-0 mt-0.5`}>
              {getIcon(alert.type)}
            </span>
            <div className="flex-1">
              <p className="font-medium">{alert.message}</p>
            </div>
            <button
              onClick={() => dismissAlert(alert.id)}
              className={`flex-shrink-0 ${colors.icon} hover:opacity-60 transition-opacity`}
              aria-label="Dismiss alert"
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}
