import { useEffect, useRef, useState } from 'react'

import AuthContext from './AuthContext'
import { supabase } from '../lib/supabase'

/* ==========================================
   Session Configuration
========================================== */

const INACTIVITY_TIMEOUT = 30 * 60 * 1000
const CHECK_INTERVAL = 1000

const ACTIVITY_STORAGE_PREFIX =
  'portfolio-studio:last-activity:'

function activityKey(userId) {
  return `${ACTIVITY_STORAGE_PREFIX}${userId}`
}

/* ==========================================
   Activity Storage
========================================== */

function getLastActivity(userId) {
  try {
    const value = localStorage.getItem(
      activityKey(userId)
    )

    if (!value) return null

    const timestamp = Number(value)

    return Number.isFinite(timestamp)
      ? timestamp
      : null
  } catch {
    return null
  }
}

function saveActivity(userId) {
  localStorage.setItem(
    activityKey(userId),
    String(Date.now())
  )
}

function clearActivity(userId) {
  if (!userId) return

  try {
    localStorage.removeItem(
      activityKey(userId)
    )
  } catch {
    // Storage may be unavailable.
  }
}

function hasSessionExpired(userId) {
  const lastActivity = getLastActivity(userId)
  const now = Date.now()

  return (
    lastActivity === null ||
    lastActivity > now ||
    now - lastActivity >= INACTIVITY_TIMEOUT
  )
}

/* ==========================================
   Verify Administrator
========================================== */

async function verifyAdmin() {
  const { data, error } = await supabase.rpc('is_admin')

  if (error) throw error

  return data === true
}

/* ==========================================
   Authentication Provider
========================================== */

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  const verifiedUserId = useRef(null)

  useEffect(() => {
    let active = true
    let revision = 0
    let timer = null
    let expiring = false

    /* Clear authorization */

    function clearAuthorization() {
      verifiedUserId.current = null

      setUser(null)
      setIsAdmin(false)
    }

    /* Automatically expire the session */

    async function expireSession() {
      if (!active || expiring) return

      expiring = true

      revision += 1
      clearTimeout(timer)

      clearAuthorization()
      setLoading(true)

      try {
        const { error } = await supabase.auth.signOut({
          scope: 'local',
        })

        if (error) {
          console.error(
            'Automatic sign-out failed:',
            error
          )
        }
      } catch (error) {
        console.error(
          'Automatic sign-out failed:',
          error
        )
      } finally {
        expiring = false

        if (active) {
          setLoading(false)
        }
      }
    }

    /* Synchronize Supabase session */

    async function syncSession(session, current) {
      const isCurrent = () =>
        active && current === revision

      if (!isCurrent() || expiring) return

      if (!session?.user) {
        clearAuthorization()
        setLoading(false)
        return
      }

      const userId = session.user.id

      /* Check persisted activity before restoring access */

      if (hasSessionExpired(userId)) {
        await expireSession()
        return
      }

      const sameVerifiedUser =
        verifiedUserId.current === userId

      if (!sameVerifiedUser) {
        clearAuthorization()
        setLoading(true)
      }

      try {
        const allowed = await verifyAdmin()

        if (!isCurrent()) return

        if (!allowed) {
          clearAuthorization()
          clearActivity(userId)
          setLoading(false)

          await supabase.auth.signOut({
            scope: 'local',
          })

          return
        }

        /* Recheck expiration after authorization */

        if (hasSessionExpired(userId)) {
          await expireSession()
          return
        }

        verifiedUserId.current = userId

        setUser(session.user)
        setIsAdmin(true)
      } catch (error) {
        if (!isCurrent()) return

        console.error(
          'Authorization failed:',
          error
        )

        clearAuthorization()
      } finally {
        if (isCurrent()) {
          setLoading(false)
        }
      }
    }

    /* ======================================
       Inactivity Monitoring
    ====================================== */

    function checkInactivity() {
      if (!active || expiring) return

      const userId = verifiedUserId.current

      if (!userId) return

      if (hasSessionExpired(userId)) {
        void expireSession()
      }
    }

    function recordActivity() {
      if (!active || expiring) return

      const userId = verifiedUserId.current

      if (!userId) return

      /* Do not revive an expired session */

      if (hasSessionExpired(userId)) {
        void expireSession()
        return
      }

      try {
        saveActivity(userId)
      } catch {
        void expireSession()
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        checkInactivity()
      }
    }

    function handleStorageChange(event) {
      const userId = verifiedUserId.current

      if (
        userId &&
        event.key === activityKey(userId)
      ) {
        checkInactivity()
      }
    }

    /* Monitor meaningful user interactions */

    const activityEvents = [
      'pointerdown',
      'keydown',
      'scroll',
      'touchstart',
    ]

    activityEvents.forEach((event) => {
      window.addEventListener(
        event,
        recordActivity,
        {
          passive: true,
          capture: true,
        }
      )
    })

    window.addEventListener(
      'focus',
      checkInactivity
    )

    window.addEventListener(
      'pageshow',
      checkInactivity
    )

    window.addEventListener(
      'storage',
      handleStorageChange
    )

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    )

    const inactivityInterval = setInterval(
      checkInactivity,
      CHECK_INTERVAL
    )

    /* ======================================
       Authentication State Listener
    ====================================== */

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

    /* Cleanup */

    return () => {
      active = false

      clearTimeout(timer)
      clearInterval(inactivityInterval)

      subscription.unsubscribe()

      activityEvents.forEach((event) => {
        window.removeEventListener(
          event,
          recordActivity,
          true
        )
      })

      window.removeEventListener(
        'focus',
        checkInactivity
      )

      window.removeEventListener(
        'pageshow',
        checkInactivity
      )

      window.removeEventListener(
        'storage',
        handleStorageChange
      )

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      )
    }
  }, [])

  /* ========================================
     Login
  ======================================== */

  async function login(email, password) {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    if (error) throw error

    try {
      /* Initialize activity for a fresh login */

      saveActivity(data.user.id)

      const allowed = await verifyAdmin()

      if (!allowed) {
        throw new Error('Unauthorized account')
      }

      return data.user

    } catch (error) {
      clearActivity(data.user?.id)

      await supabase.auth.signOut({
        scope: 'local',
      })

      throw error
    }
  }

  /* ========================================
     Logout
  ======================================== */

  async function logout() {
    const userId = verifiedUserId.current

    const { error } = await supabase.auth.signOut()

    if (error) throw error

    clearActivity(userId)

    verifiedUserId.current = null

    setUser(null)
    setIsAdmin(false)
    setLoading(false)
  }

  /* ========================================
     Authentication Context
  ======================================== */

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