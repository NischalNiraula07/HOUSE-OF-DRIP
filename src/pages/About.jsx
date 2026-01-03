import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function About() {
  const [activeTab, setActiveTab] = useState('mission')

  const team = [
    {
      id: 1,
      name: 'Alex Johnson',
      role: 'Founder & CEO',
      icon: '👔',
      bio: 'Visionary leader with 15 years in fashion'
    },
    {
      id: 2,
      name: 'Sarah Chen',
      role: 'Creative Director',
      icon: '🎨',
      bio: 'Award-winning designer and innovator'
    },
    {
      id: 3,
      name: 'Michael Brown',
      role: 'Operations Manager',
      icon: '⚙️',
      bio: 'Expert in supply chain and logistics'
    },
    {
      id: 4,
      name: 'Emma Davis',
      role: 'Head of Marketing',
      icon: '📱',
      bio: 'Digital marketing strategist and brand builder'
    },
  ]

  const values = [
    {
      id: 1,
      title: 'Quality First',
      description: 'We never compromise on the quality of our products. Every piece is carefully crafted.',
      icon: '✨'
    },
    {
      id: 2,
      title: 'Sustainability',
      description: 'Committed to eco-friendly practices and responsible sourcing of materials.',
      icon: '🌱'
    },
    {
      id: 3,
      title: 'Innovation',
      description: 'Constantly pushing boundaries to bring fresh designs and trends to our customers.',
      icon: '🚀'
    },
    {
      id: 4,
      title: 'Community',
      description: 'Building a community of fashion enthusiasts who share our vision and values.',
      icon: '👥'
    },
  ]

  const milestones = [
    { year: '2018', milestone: 'HOD Founded with a vision to revolutionize fashion' },
    { year: '2019', milestone: 'Launched our first flagship store in the city center' },
    { year: '2021', milestone: 'Reached 100,000 satisfied customers worldwide' },
    { year: '2023', milestone: 'Expanded to 5 international locations' },
    { year: '2024', milestone: 'Introduced sustainable collection line' },
    { year: '2025', milestone: 'Launched innovative e-commerce platform' },
  ]

  return (
    <div className="pt-20 bg-white">
      {/* Hero Section */}
      <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'url(data:image/svg+xml,<svg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><g fill="%23ffffff" fill-opacity="0.1"><path d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/></g></g></svg>)'
        }}></div>
        <div className="relative text-center px-6 max-w-4xl">
          <h1 className="text-7xl font-bold text-white mb-6">About HOD</h1>
          <p className="text-2xl text-gray-300 font-light mb-8">House of Drip - Where Style Meets Quality</p>
          <p className="text-xl text-gray-400">Crafting timeless fashion pieces for the modern individual</p>
        </div>
      </div>

      {/* Our Story Section */}
      <div className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-5xl font-bold text-gray-900 mb-6">Our Story</h2>
            <p className="text-lg text-gray-600 mb-4">
              HOD was born from a simple passion: creating exceptional fashion pieces that make people feel confident and stylish. What started as a dream in a small studio has grown into a thriving fashion brand trusted by thousands.
            </p>
            <p className="text-lg text-gray-600 mb-4">
              We believe fashion should be accessible, sustainable, and expressive. Every product in our collection is designed with meticulous attention to detail, ensuring that you're not just buying clothes, but investing in quality pieces that last.
            </p>
            <p className="text-lg text-gray-600">
              Today, HOD stands as a symbol of quality, innovation, and commitment to our customers and the environment.
            </p>
          </div>
          <div className="relative h-96 bg-gradient-to-br from-blue-400 to-purple-600 rounded-3xl flex items-center justify-center shadow-xl">
            <div className="text-9xl">👕</div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="w-full bg-gray-50 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold text-gray-900 mb-4 text-center">Our Values</h2>
          <p className="text-center text-gray-600 text-lg mb-16">The principles that guide everything we do</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <div
                key={value.id}
                className="bg-white rounded-2xl p-8 border border-gray-200 hover:border-gray-400 hover:shadow-lg transition-all duration-300 text-center"
              >
                <div className="text-6xl mb-4">{value.icon}</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="max-w-4xl mx-auto px-6 py-24">
        <h2 className="text-5xl font-bold text-gray-900 mb-4 text-center">Our Journey</h2>
        <p className="text-center text-gray-600 text-lg mb-16">Milestones that shaped our growth</p>
        
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-black to-gray-300"></div>
          
          {/* Timeline items */}
          <div className="space-y-12">
            {milestones.map((item, index) => (
              <div key={index} className={`flex items-center ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className="w-1/2"></div>
                <div className="relative w-1/2 px-8">
                  <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-lg">
                    <span className="text-sm font-bold text-black bg-black text-white px-3 py-1 rounded-full inline-block mb-3">
                      {item.year}
                    </span>
                    <p className="text-gray-700 font-semibold">{item.milestone}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="w-full bg-gray-50 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold text-gray-900 mb-4 text-center">Meet Our Team</h2>
          <p className="text-center text-gray-600 text-lg mb-16">Passionate people behind the brand</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="bg-gradient-to-br from-indigo-400 to-purple-500 h-48 flex items-center justify-center">
                  <div className="text-7xl">{member.icon}</div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                  <p className="text-sm font-semibold text-gray-600 mb-3">{member.role}</p>
                  <p className="text-gray-600 text-sm">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-white mb-6">Get in Touch</h2>
          <p className="text-xl text-gray-300 mb-8">We'd love to hear from you. Reach out with any questions or feedback.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
              <div className="text-4xl mb-4">📧</div>
              <h3 className="text-white font-bold mb-2">Email</h3>
              <p className="text-gray-300">hello@hod.com</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-white font-bold mb-2">Phone</h3>
              <p className="text-gray-300">+1 (555) 123-4567</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
              <div className="text-4xl mb-4">📍</div>
              <h3 className="text-white font-bold mb-2">Location</h3>
              <p className="text-gray-300">123 Fashion Ave, City</p>
            </div>
          </div>

          <Link
            to="/store"
            className="inline-block bg-white text-black px-12 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors duration-300 shadow-lg hover:shadow-xl"
          >
            Explore Our Collections
          </Link>
        </div>
      </div>

      {/* Social Media Section */}
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Follow Us</h2>
        <div className="flex justify-center gap-6">
          <a href="#" className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl hover:bg-gray-200 transition-colors">👍</a>
          <a href="#" className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl hover:bg-gray-200 transition-colors">🐦</a>
          <a href="#" className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl hover:bg-gray-200 transition-colors">📷</a>
          <a href="#" className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl hover:bg-gray-200 transition-colors">▶️</a>
        </div>
      </div>
    </div>
  )
}
