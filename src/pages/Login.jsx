import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email')
      return
    }

    setIsLoading(true)
    
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="hod-auth-page">
      <section className="hod-auth-art" aria-label="House of Drip account access">
        <Link to="/" className="hod-auth-back">← House of Drip</Link>
        <div className="hod-auth-art-copy">
          <p className="hod-kicker">House of Drip · Account</p>
          <h1>Welcome<br />back.</h1>
          <p>Heritage in Every Stitch.</p>
        </div>
        <div className="hod-auth-art-mark" aria-hidden="true">
          <img className="hod-auth-art-lockup" src="/assets/logo/HOD_lockup_white.png" alt="House of Drip" />
        </div>
      </section>

      <section className="hod-auth-panel">
        <div className="hod-auth-form-wrap">
          <header className="hod-auth-heading">
            <p className="hod-kicker">Sign in</p>
            <h2>Account access</h2>
          </header>

          {error && <div className="hod-auth-error" role="alert">{error}</div>}

          <form onSubmit={handleLogin} className="hod-auth-form">
            <label>
              <span>Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>

            <label>
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </label>

            <div className="hod-auth-options">
              <label><input type="checkbox" /><span>Remember me</span></label>
              <Link to="/">Forgot password?</Link>
            </div>

            <button type="submit" className="hod-auth-submit" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="hod-auth-divider"><span>Or continue with</span></div>

          <div className="hod-auth-socials">
            <button type="button"><span>G</span> Google</button>
            <button type="button"><span>f</span> Facebook</button>
          </div>

          <p className="hod-auth-switch">Don't have an account? <Link to="/signup">Create one</Link></p>
        </div>
      </section>
    </main>
  )
}
