import { useState } from 'react'

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill in all required fields')
      return
    }
    setSubmitted(true)
    setFormData({ name: '', email: '', subject: '', message: '' })
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="pt-20 pb-12">
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-2">Get in Touch</h1>
          <p className="text-gray-300">We'd love to hear from you. Send us a message!</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h3 className="text-2xl font-bold mb-4 text-black">Contact Info</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-black mb-2">📍 Address</h4>
                  <p className="text-gray-600">123 Fashion Street<br/>New York, NY 10001<br/>USA</p>
                </div>
                <div>
                  <h4 className="font-bold text-black mb-2">📞 Phone</h4>
                  <p className="text-gray-600">+1 (555) 123-4567</p>
                </div>
                <div>
                  <h4 className="font-bold text-black mb-2">✉️ Email</h4>
                  <p className="text-gray-600">support@hod.com<br/>info@hod.com</p>
                </div>
                <div>
                  <h4 className="font-bold text-black mb-2">🕒 Hours</h4>
                  <p className="text-gray-600">Monday - Friday: 9am - 6pm<br/>Saturday: 10am - 4pm<br/>Sunday: Closed</p>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-4 text-black">Follow Us</h3>
              <div className="flex gap-4">
                <a href="#" className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors">
                  f
                </a>
                <a href="#" className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors">
                  𝕏
                </a>
                <a href="#" className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors">
                  📷
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-8">
              <h2 className="text-3xl font-bold mb-8 text-black">Send us a Message</h2>
              
              {submitted && (
                <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-700 font-semibold">✓ Thank you for your message! We'll get back to you soon.</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-black font-semibold mb-2">Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-black font-semibold mb-2">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      placeholder="Your email"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-black font-semibold mb-2">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Message subject"
                  />
                </div>
                <div>
                  <label className="block text-black font-semibold mb-2">Message *</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows="6"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Your message..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-bold text-lg"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-4xl font-bold mb-8 text-black">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-3 text-black">What's your return policy?</h3>
              <p className="text-gray-600">We offer 30-day returns on all items. Products must be in original condition with tags attached.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-3 text-black">How long does shipping take?</h3>
              <p className="text-gray-600">Standard shipping takes 5-7 business days. Express shipping available for 2-3 business days.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-3 text-black">Do you ship internationally?</h3>
              <p className="text-gray-600">Yes! We ship to over 100 countries worldwide. Shipping costs vary by location.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-3 text-black">How can I track my order?</h3>
              <p className="text-gray-600">You'll receive a tracking number via email once your order ships. Track it on our website anytime.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
