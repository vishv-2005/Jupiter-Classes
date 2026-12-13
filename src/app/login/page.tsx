'use client'

import { Eye, EyeOff, LockKeyhole, Phone } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { EntryFrame } from '@/components/entry/entry-frame'
import { JupiterScene } from '@/components/entry/jupiter-scene'
import styles from '@/components/entry/entry.module.css'
import { useAuth } from '@/lib/auth-context'

export default function LoginPage() {
  const { login, user, isLoading } = useAuth()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (user && !isSubmitting) window.location.replace('/')
  }, [user, isSubmitting])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const result = await login(phone, password)
      if (result.success) {
        window.location.replace('/')
        return
      }
      setError(result.error || 'Could not sign in. Please try again.')
    } catch {
      setError('Could not sign in. Check your connection and try again.')
    }
    setIsSubmitting(false)
  }

  const busy = isLoading || isSubmitting || Boolean(user)

  return (
    <EntryFrame signIn>
      <main className={styles.loginStage} data-jupiter-stage>
        <JupiterScene className={styles.loginScene} />
        <div className={styles.loginPanel}>
          <p className={styles.eyebrow}>Staff &amp; parent portal</p>
          <h1 className={styles.loginTitle}>Sign in</h1>
          <p className={styles.formIntro}>Use your registered mobile number to access the portal.</p>

          <form onSubmit={handleSubmit} className={styles.form} aria-busy={busy}>
            <div className={styles.field}>
              <label htmlFor="mobile">Mobile number</label>
              <div className={styles.inputShell}>
                <Phone size={18} aria-hidden="true" />
                <span className={styles.dialCode}>+91</span>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value.replace(/\D/g, ''))
                    setError('')
                  }}
                  placeholder="10-digit mobile number"
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>
              <div className={styles.inputShell}>
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && <p className={styles.formError} role="alert">{error}</p>}
            <button className={styles.primaryButton} type="submit" disabled={busy}>
              {isSubmitting || user ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className={styles.formHelp}>If you need help with your account, contact the institute administrator.</p>
        </div>
      </main>
    </EntryFrame>
  )
}
