import { useEffect, useState } from 'react'

import {
  Navigate
} from 'react-router-dom'

import { supabase } from '../lib/supabase'

export default function ProtectedRoute({
  children,
  allowedRoles
}) {

  const [loading,
    setLoading] =
    useState(true)

  const [authorized,
    setAuthorized] =
    useState(false)

  useEffect(() => {

    checkAccess()

  }, [])

  async function checkAccess() {

    try {

      const {
        data: { session }
      } = await supabase.auth.getSession()

      if (!session) {

        setAuthorized(false)

        setLoading(false)

        return
      }

      const user =
        session.user

      if (!user) {

        setAuthorized(false)

        setLoading(false)

        return
      }

      const {
        data: profile,
        error
      } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (
        error ||
        !profile
      ) {

        setAuthorized(false)

        setLoading(false)

        return
      }

      if (
        profile.approval_status ===
        'suspended'
      ) {

        if (
        profile.is_active ===
        false
      ) {

        setAuthorized(false)

        setLoading(false)

        return
        }

        setAuthorized(false)

        setLoading(false)

        return
      }

      if (
        profile.role ===
          'doctor' &&
        profile.approval_status !==
          'approved'
      ) {

        setAuthorized(false)

        setLoading(false)

        return
      }

      if (
        !allowedRoles.includes(
          profile.role
        )
      ) {

        setAuthorized(false)

        setLoading(false)

        return
      }

      setAuthorized(true)

      setLoading(false)

    } catch (error) {

      console.log(error)

      setAuthorized(false)

      setLoading(false)
    }
  }

  if (loading) {

    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor:
            '#020617',
          color: 'white',
          display: 'flex',
          justifyContent:
            'center',
          alignItems: 'center',
          fontSize: '32px'
        }}
      >
        Validando acceso...
      </div>
    )
  }

  if (!authorized) {

    return (
      <Navigate to='/' />
    )
  }

  return children
}