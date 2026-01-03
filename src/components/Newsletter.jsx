import { useState, useEffect } from 'react'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [toast, setToast] = useState(null)
  const [isSubscribed, setIsSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    
    if (!email.trim()) {
      setToast('Please enter an email address')
      return
    }

    if (!email.includes('@')) {
      setToast('Please enter a valid email address')
      return
    }

    // Get existing subscribers from localStorage
    const subscribers = JSON.parse(localStorage.getItem('newsletterSubscribers') || '[]')
    
    // Check if already subscribed
    if (subscribers.includes(email)) {
      setToast('Already subscribed with this email!')
      return
    }

    // Add new subscriber
    subscribers.push(email)
    localStorage.setItem('newsletterSubscribers', JSON.stringify(subscribers))

    setToast('Successfully subscribed to our newsletter!')
    setEmail('')
    setIsSubscribed(true)
    setTimeout(() => setIsSubscribed(false), 3000)
  }

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(t)
    }
  }, [toast])

  return (
    <div className="bg-gray-900 text-white py-16 px-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-white text-gray-900 px-6 py-3 rounded-full shadow-lg animate-fadeIn font-semibold">
          {toast}
        </div>
      )}
      
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Stay Updated</h2>
          <p className="text-gray-300 mb-8">
            Subscribe to our newsletter to get the latest updates on new collections, exclusive offers, and styling tips.
          </p>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-white/50 transition-colors"
            />
            <button
              type="submit"
              disabled={isSubscribed}
              className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
                isSubscribed
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-900 hover:bg-gray-100'
              }`}
            >
              {isSubscribed ? '✓ Subscribed' : 'Subscribe'}
            </button>
          </form>

          <p className="text-xs text-gray-400 mt-4">
            We respect your privacy. Unsubscribe at any time.
          </p>
        </div>
      </div>
    </div>
  )
}
