import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import authService from '../../services/authService'
import { useAuth } from '../../hooks/useAuth'
import { validateEmail, validatePassword } from '../../utils/validators'

const splitFullName = (value) => {
  const [firstName, ...rest] = value.trim().split(/\s+/)
  return {
    firstName: firstName || '',
    lastName: rest.join(' ') || firstName || ''
  }
}

export default function Register() {
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin, login } = useAuth()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/'} replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const validateForm = () => {
    const nextErrors = {}

    if (formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Enter your full name.'
    }

    if (!validateEmail(formData.email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!validatePassword(formData.password)) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')

    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      const { firstName, lastName } = splitFullName(formData.fullName)
      const response = await authService.register({
        firstName,
        lastName,
        email: formData.email,
        password: formData.password
      })

      login(response.data.user, response.data.token)
      navigate('/', { replace: true })
    } catch (error) {
      setServerError(error.response?.data?.message || 'Unable to register right now.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <section className="auth-card">
        <div className="auth-card__copy">
          <span className="eyebrow">Create Account</span>
          <h1>Register before entering the website flow.</h1>
          <p>
            New users must register first, then they can access the landing page, dashboard,
            disease forms, reports, history, and chatbot tools.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {serverError ? <div className="form-alert">{serverError}</div> : null}

          <label>
            Full Name
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
            {errors.fullName ? <small className="field-error">{errors.fullName}</small> : null}
          </label>

          <label>
            Email
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
            />
            {errors.email ? <small className="field-error">{errors.email}</small> : null}
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 6 characters"
            />
            {errors.password ? <small className="field-error">{errors.password}</small> : null}
          </label>

          <label>
            Confirm Password
            <input
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
            />
            {errors.confirmPassword ? <small className="field-error">{errors.confirmPassword}</small> : null}
          </label>

          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>

          <button type="button" className="secondary-button secondary-button--compact" onClick={() => navigate('/admin/login')}>
            Admin Log In
          </button>

          <p className="auth-switch">
            Already registered? <Link to="/login">Log in here</Link>
          </p>
        </form>
      </section>
    </AuthLayout>
  )
}
