import { useState } from 'react'

import {
  useNavigate
} from 'react-router-dom'

import { supabase } from '../lib/supabase'

export default function LoginPage() {

  const navigate =
    useNavigate()

  const [email,
    setEmail] =
    useState('')

  const [password,
    setPassword] =
    useState('')

  const [loading,
    setLoading] =
    useState(false)

  async function handleLogin(e) {

    e.preventDefault()

    setLoading(true)

    const {
      data,
      error
    } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {

      alert(error.message)

      setLoading(false)

      return
    }

    const user =
      data.user

    if (!user) {

      alert(
        'Usuario no encontrado'
      )

      setLoading(false)

      return
    }

    const {
      data: profile
    } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!profile) {

      alert(
        'Perfil no encontrado'
      )

      setLoading(false)

      return
    }

    if (
      profile.role ===
      'doctor'
    ) {

      navigate('/doctor')
    }

    else if (
      profile.role ===
      'collaborator'
    ) {

      navigate('/dashboard')
    }

    else if (
      profile.role ===
      'admin'
    ) {

      navigate('/admin')
    }

    else if (
      profile.role ===
      'owner'
    ) {

      navigate('/root')
    }

    else {

      navigate('/')
    }

    setLoading(false)
  }

  return (

    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor:
          '#0f172a'
      }}
    >

      <form
        onSubmit={handleLogin}
        style={{
          backgroundColor:
            '#111827',
          padding: '40px',
          borderRadius: '20px',
          width: '350px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >

        <h1
          style={{
            color: 'white',
            textAlign: 'center',
            fontSize: '42px',
            lineHeight: '1.1',
            marginBottom: '10px'
          }}
        >
          ORVIAN
          <br />
          EMERGENCY
        </h1>

        <input
          type='email'
          placeholder='Correo'
          value={email}
          onChange={(e) =>
            setEmail(
              e.target.value
            )
          }
          style={{
            padding: '14px',
            borderRadius: '10px',
            border: 'none'
          }}
        />

        <input
          type='password'
          placeholder='Contraseña'
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          style={{
            padding: '14px',
            borderRadius: '10px',
            border: 'none'
          }}
        />

        <button
          disabled={loading}
          style={{
            padding: '14px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor:
              '#6366f1',
            color: 'white',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {
            loading
              ? 'Ingresando...'
              : 'Ingresar'
          }
        </button>

        <button
          type='button'
          onClick={() =>
            navigate('/register')
          }
          style={{
            background: 'none',
            border: 'none',
            color: '#a5b4fc',
            fontSize: '15px',
            cursor: 'pointer',
            marginTop: '4px'
          }}
        >
          Registro de nuevo usuario
        </button>

      </form>

    </div>
  )
}