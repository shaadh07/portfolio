
import { useEffect, useState } from 'react'
import AuthContext from './AuthContext'
import { supabase } from '../lib/supabase'

async function verifyAdmin() {
  const { data, error } = await supabase.rpc('is_admin')

  if (error) throw error

  return data === true
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    let revision = 0

    async function syncSession(session, current) {
      if (!active || current !== revision) return

      setLoading(true)
      setUser(null)
      setIsAdmin(false)

      try {
        if (!session?.user) return

        const allowed = await verifyAdmin()

        if (!active || current !== revision) return

        if (allowed) {
          setUser(session.user)
          setIsAdmin(true)
        } else {
          await supabase.auth.signOut()
        }
      } catch (error) {
        console.error('Authorization failed:', error.message)
      } finally {
        if (active && current === revision) {
          setLoading(false)
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const current = ++revision

        setTimeout(() => {
          syncSession(session, current)
        }, 0)
      }
    )

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  async function login(email, password) {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    if (error) throw error

    try {
      const allowed = await verifyAdmin()

      if (!allowed) {
        throw new Error('Unauthorized account')
      }

      return data.user
    } catch (error) {
      await supabase.auth.signOut()
      throw error
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()

    if (error) throw error

    setUser(null)
    setIsAdmin(false)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
