import { createContext, useState, useCallback, useContext } from 'react'

export const AlertContext = createContext()

export function useAlert() {
  const context = useContext(AlertContext)
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider')
  }
  return context
}

export function AlertProvider({ children }) {
  const [alerts, setAlerts] = useState([])

  const showAlert = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now()
    const alert = { id, message, type, duration }

    setAlerts((prev) => [...prev, alert])

    if (duration > 0) {
      setTimeout(() => {
        setAlerts((prev) => prev.filter((a) => a.id !== id))
      }, duration)
    }

    return id
  }, [])

  const showSuccess = useCallback((message, duration = 4000) => {
    return showAlert(message, 'success', duration)
  }, [showAlert])

  const showError = useCallback((message, duration = 5000) => {
    return showAlert(message, 'error', duration)
  }, [showAlert])

  const showWarning = useCallback((message, duration = 4000) => {
    return showAlert(message, 'warning', duration)
  }, [showAlert])

  const showInfo = useCallback((message, duration = 3000) => {
    return showAlert(message, 'info', duration)
  }, [showAlert])

  const dismissAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }, [])

  const dismissAll = useCallback(() => {
    setAlerts([])
  }, [])

  const value = {
    alerts,
    showAlert,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    dismissAlert,
    dismissAll,
  }

  return (
    <AlertContext.Provider value={value}>
      {children}
    </AlertContext.Provider>
  )
}
