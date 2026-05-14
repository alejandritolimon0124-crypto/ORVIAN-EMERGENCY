import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function RootDashboard() {

  const [systemEnabled,
    setSystemEnabled] =
    useState(true)

  useEffect(() => {

    loadSystemStatus()

  }, [])

  async function loadSystemStatus() {

    const { data } = await supabase
      .from('system_config')
      .select('*')
      .eq(
        'key',
        'system_enabled'
      )
      .single()

    if (data) {

      setSystemEnabled(
        data.value === 'true'
      )
    }
  }

  async function toggleSystem() {

    const newValue =
      !systemEnabled

    await supabase
      .from('system_config')
      .update({
        value:
          newValue.toString()
      })
      .eq(
        'key',
        'system_enabled'
      )

    setSystemEnabled(newValue)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor:
          '#020617',
        color: 'white',
        padding: '30px'
      }}
    >
      <h1
        style={{
          fontSize: '46px',
          textAlign: 'center',
          marginBottom: '40px'
        }}
      >
        ROOT CONTROL ORVIAN
      </h1>

      <div
        style={{
          backgroundColor:
            '#111827',
          borderRadius: '24px',
          padding: '40px',
          marginBottom: '30px'
        }}
      >
        <div
          style={{
            fontSize: '28px',
            marginBottom: '20px'
          }}
        >
          Estado global del sistema
        </div>

        <div
          style={{
            fontSize: '42px',
            fontWeight: 'bold',
            color:
              systemEnabled
                ? '#16a34a'
                : '#dc2626'
          }}
        >
          {systemEnabled
            ? 'ORVIAN ACTIVO'
            : 'ORVIAN APAGADO'}
        </div>
      </div>

      <button
        onClick={toggleSystem}
        style={{
          width: '100%',
          padding: '30px',
          borderRadius: '24px',
          border: 'none',
          backgroundColor:
            systemEnabled
              ? '#dc2626'
              : '#16a34a',
          color: 'white',
          fontSize: '34px',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
      >
        {systemEnabled
          ? 'APAGAR ORVIAN'
          : 'ENCENDER ORVIAN'}
      </button>
    </div>
  )
}