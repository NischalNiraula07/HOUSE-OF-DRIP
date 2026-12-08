import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuth()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setIsLoading(true)

    try {
      await register(formData.name, formData.email, formData.password)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="hod-auth-page">
      <section className="hod-auth-art" aria-label="House of Drip account registration">
        <Link to="/" className="hod-auth-back">← House of Drip</Link>
        <div className="hod-auth-art-copy">
          <p className="hod-kicker">House of Drip · Account</p>
          <h1>Join the<br />collection.</h1>
          <p>Heritage in Every Stitch.</p>
        </div>
        <img className="hod-auth-art-lockup" src="/assets/logo/HOD_lockup_white.png" alt="House of Drip" />
      </section>

      <section className="hod-auth-panel">
        <div className="hod-auth-form-wrap">
          <header className="hod-auth-heading">
            <p className="hod-kicker">Create account</p>
            <h2>Join House of Drip</h2>
          </header>

          {error && <div className="hod-auth-error" role="alert">{error}</div>}

          <form onSubmit={handleSignup} className="hod-auth-form">
            <label>
              <span>Full name</span>
              <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" autoComplete="name" />
            </label>

            <label>
              <span>Email address</span>
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" />
            </label>

            <label>
              <span>Password</span>
              <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="At least 6 characters" autoComplete="new-password" />
            </label>

            <label>
              <span>Confirm password</span>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Repeat password" autoComplete="new-password" />
            </label>

            <label className="hod-auth-options"><input type="checkbox" required /><span>I agree to the Terms and Privacy Policy</span></label>

            <button type="submit" className="hod-auth-submit" disabled={isLoading}>{isLoading ? 'Creating account...' : 'Create account'}</button>
          </form>

          <p className="hod-auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </section>
    </main>
  )
}
