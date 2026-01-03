import { useState, useContext } from 'react'
import { ReviewContext } from '../context/ReviewContext'

export default function Reviews({ productId, productName }) {
  const { getProductReviews, addReview, getAverageRating } = useContext(ReviewContext)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const reviews = getProductReviews(productId)
  const averageRating = getAverageRating(productId)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title || !comment) {
      alert('Please fill in all fields')
      return
    }

    addReview(productId, {
      rating,
      title,
      comment,
      author: 'Anonymous',
      date: new Date().toLocaleDateString(),
    })

    setRating(5)
    setTitle('')
    setComment('')
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="mt-12">
      <h2 className="text-3xl font-bold mb-8 text-black">Customer Reviews</h2>

      {/* Rating Summary */}
      {reviews.length > 0 && (
        <div className="mb-8 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center">
              <div className="text-4xl font-bold text-black">{averageRating}</div>
              <div className="flex gap-1 my-2">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={i < Math.floor(averageRating) ? 'text-yellow-400' : 'text-gray-300'}>
                    ★
                  </span>
                ))}
              </div>
              <div className="text-sm text-gray-600">Based on {reviews.length} reviews</div>
            </div>
            <div className="flex-1">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = reviews.filter((r) => r.rating === stars).length
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                return (
                  <div key={stars} className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-gray-600 w-12">{stars} ★</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${percentage}%` }}></div>
                    </div>
                    <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Review Form */}
      <div className="mb-8 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
        <h3 className="text-xl font-bold mb-6 text-black">Write a Review</h3>

        {submitted && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-700 font-semibold">✓ Thank you for your review!</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-black font-semibold mb-2">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((stars) => (
                <button
                  key={stars}
                  type="button"
                  onClick={() => setRating(stars)}
                  className={`text-4xl transition-colors ${stars <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">Review Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="e.g., Great quality and fit!"
            />
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">Your Review</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows="5"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Share your experience with this product..."
            />
          </div>

          <button
            type="submit"
            className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold"
          >
            Submit Review
          </button>
        </form>
      </div>

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review, idx) => (
            <div key={idx} className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-bold text-black">{review.title}</h4>
                  <div className="flex gap-1 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < review.rating ? 'text-yellow-400' : 'text-gray-300'}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-sm text-gray-500">{review.date}</span>
              </div>
              <p className="text-gray-700 mb-3">{review.comment}</p>
              <p className="text-sm text-gray-500">by {review.author}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-600">No reviews yet. Be the first to review this product!</p>
        </div>
      )}
    </div>
  )
}
