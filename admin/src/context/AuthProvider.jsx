
import { useEffect, useRef, useState } from 'react'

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

  const verifiedUserId = useRef(null)

  useEffect(() => {
    let active = true
    let revision = 0
    let timer = null

    function clearAuthorization() {
      verifiedUserId.current = null
      setUser(null)
      setIsAdmin(false)
    }

    async function syncSession(session, current) {
      const isCurrent = () =>
        active && current === revision

      if (!isCurrent()) return

      if (!session?.user) {
        clearAuthorization()
        setLoading(false)
        return
      }

      const sameVerifiedUser =
        verifiedUserId.current === session.user.id

      if (!sameVerifiedUser) {
        clearAuthorization()
        setLoading(true)
      }

      try {
        const allowed = await verifyAdmin()

        if (!isCurrent()) return

        if (!allowed) {
          clearAuthorization()
          setLoading(false)

          await supabase.auth.signOut()
          return
        }

        verifiedUserId.current = session.user.id

        setUser(session.user)
        setIsAdmin(true)
      } catch (error) {
        if (!isCurrent()) return

        console.error('Authorization failed:', error)

        clearAuthorization()
      } finally {
        if (isCurrent()) {
          setLoading(false)
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const current = ++revision

        clearTimeout(timer)

        timer = setTimeout(() => {
          syncSession(session, current)
        }, 0)
      }
    )

    return () => {
      active = false
      clearTimeout(timer)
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

    verifiedUserId.current = null

    setUser(null)
    setIsAdmin(false)
    setLoading(false)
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
