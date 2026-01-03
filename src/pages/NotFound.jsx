import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="pt-20 pb-12 min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <div className="text-center">
          <div className="text-9xl font-black text-transparent bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text mb-4">
            404
          </div>
          <h1 className="text-4xl font-bold text-black mb-2">Page Not Found</h1>
          <p className="text-gray-600 text-lg mb-8">
            Sorry, the page you're looking for doesn't exist or has been moved.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
            >
              Go Home
            </Link>
            <Link
              to="/store"
              className="bg-gray-200 text-black px-8 py-3 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
            >
              Continue Shopping
            </Link>
          </div>

          {/* Illustration */}
          <div className="mt-12">
            <div className="inline-block text-9xl">🔍</div>
          </div>
        </div>
      </div>
    </div>
  )
}
