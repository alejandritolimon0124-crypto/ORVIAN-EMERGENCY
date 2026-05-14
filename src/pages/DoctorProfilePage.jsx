import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function DoctorProfilePage() {

  const navigate =
    useNavigate()

  const [darkMode,
    setDarkMode] =
    useState(true)

  const [loading,
    setLoading] =
    useState(true)

  const [profile,
    setProfile] =
    useState(null)

  const [alerts,
    setAlerts] =
    useState([])

  const [specialties,
    setSpecialties] =
    useState([])

  const [fullName,
    setFullName] =
    useState('')

  const [email,
    setEmail] =
    useState('')

  const [cellphone,
    setCellphone] =
    useState('')

  const [nip,
    setNip] =
    useState('')

  const [specialtyId,
    setSpecialtyId] =
    useState('')

  useEffect(() => {

    loadProfile()

  }, [])

  async function loadProfile() {

    setLoading(true)

    const {
      data: { user }
    } = await supabase
      .auth
      .getUser()

    if (!user) {

      setLoading(false)

      return
    }

    const { data: profileData } =
      await supabase
        .from('profiles')
        .select('*')
        .eq(
          'id',
          user.id
        )
        .single()

    setProfile(profileData)

    setFullName(
      profileData?.full_name || ''
    )

    setEmail(
      profileData?.email || ''
    )

    setCellphone(
      profileData?.cellphone || ''
    )

    setNip(
      profileData?.nip || ''
    )

    setSpecialtyId(
      profileData?.specialty_id || ''
    )

    const { data: specialtiesData } =
      await supabase
        .from('specialties')
        .select('*')
        .order('name')

    setSpecialties(
      specialtiesData || []
    )

    const { data: alertsData } =
      await supabase
        .from('alerts')
        .select('*')
        .eq(
          'responded_by',
          user.id
        )
        .order(
          'created_at',
          {
            ascending: false
          }
        )

    setAlerts(
      alertsData || []
    )

    setLoading(false)
  }

  async function saveProfile() {

    if (!profile) return

    const { error } =
      await supabase
        .from('profiles')
        .update({

          full_name:
            fullName,

          cellphone,

          nip,

          specialty_id:
            specialtyId
        })
        .eq(
          'id',
          profile.id
        )

    if (error) {

      console.log(error)

      alert(error.message)

      return
    }

    alert(
      'Perfil actualizado'
    )

    loadProfile()
  }

  function getPerformanceColor() {

    const delays =
      profile?.delay_count || 0

    if (delays === 0) {
      return '#9333ea'
    }

    if (delays <= 5) {
      return '#eab308'
    }

    return '#dc2626'
  }

  function getPerformanceText() {

    const delays =
      profile?.delay_count || 0

    if (delays === 0) {
      return 'EXCELENCIA'
    }

    if (delays <= 5) {
      return 'DEFICIENCIA'
    }

    return 'MAL DESEMPEÑO'
  }

  const background =
    darkMode
      ? 'linear-gradient(to bottom, #020617, #0f172a)'
      : '#f1f5f9'

  const cardBackground =
    darkMode
      ? '#111827'
      : '#ffffff'

  const textColor =
    darkMode
      ? 'white'
      : '#0f172a'

  const secondaryBox =
    darkMode
      ? '#1e293b'
      : '#f8fafc'

  return (

    <div
      style={{
        minHeight: '100vh',

        background,

        padding: '24px',

        color:
          textColor
      }}
    >

      <div
        style={{
          display: 'flex',

          justifyContent:
            'space-between',

          alignItems:
            'center',

          marginBottom:
            '24px'
        }}
      >

        <button
          onClick={() =>
            navigate('/doctor')
          }
          style={{
            padding:
              '12px 18px',

            borderRadius:
              '12px',

            border: 'none',

            backgroundColor:
              '#6366f1',

            color: 'white',

            cursor:
              'pointer',

            fontWeight:
              'bold'
          }}
        >
          ← Regresar
        </button>

        <button
          onClick={() =>
            setDarkMode(
              !darkMode
            )
          }
          style={{
            padding:
              '12px 18px',

            borderRadius:
              '12px',

            border:
              darkMode
                ? 'none'
                : '1px solid #cbd5e1',

            backgroundColor:
              darkMode
                ? '#1e293b'
                : 'white',

            color:
              darkMode
                ? 'white'
                : '#0f172a',

            cursor:
              'pointer',

            fontWeight:
              'bold'
          }}
        >
          {
            darkMode
              ? '☀️ Claro'
              : '🌙 Oscuro'
          }
        </button>

      </div>

      <h1
        style={{
          fontSize: '42px',
          marginBottom: '30px'
        }}
      >
        Mi Perfil
      </h1>

      {
        loading && (
          <div>
            Cargando...
          </div>
        )
      }

      {
        !loading &&
        profile && (

          <div
            style={{
              display: 'grid',
              gap: '24px'
            }}
          >

            <div
              style={{
                backgroundColor:
                  cardBackground,

                borderRadius:
                  '24px',

                padding:
                  '28px',

                boxShadow:
                  darkMode
                    ? 'none'
                    : '0 4px 18px rgba(15,23,42,0.08)'
              }}
            >

              <h2
                style={{
                  marginBottom:
                    '24px',

                  fontSize:
                    '28px'
                }}
              >
                Datos personales
              </h2>

              <div
                style={{
                  display: 'grid',
                  gap: '18px'
                }}
              >

                <input
                  value={fullName}
                  onChange={(e) =>
                    setFullName(
                      e.target.value
                    )
                  }
                  placeholder='Nombre'
                  style={{
                    ...inputStyle,
                    backgroundColor:
                      secondaryBox,
                    color:
                      textColor
                  }}
                />

                <input
                  value={email}
                  disabled
                  placeholder='Correo'
                  style={{
                    ...inputStyle,
                    backgroundColor:
                      secondaryBox,
                    color:
                      textColor,
                    opacity: 0.7
                  }}
                />

                <input
                  value={cellphone}
                  onChange={(e) =>
                    setCellphone(
                      e.target.value
                    )
                  }
                  placeholder='Celular'
                  style={{
                    ...inputStyle,
                    backgroundColor:
                      secondaryBox,
                    color:
                      textColor
                  }}
                />

                <input
                  value={nip}
                  onChange={(e) =>
                    setNip(
                      e.target.value
                    )
                  }
                  placeholder='NIP'
                  style={{
                    ...inputStyle,
                    backgroundColor:
                      secondaryBox,
                    color:
                      textColor
                  }}
                />

                <div>

                  <div
                    style={{
                      marginBottom:
                        '10px',

                      fontWeight:
                        'bold'
                    }}
                  >
                    Especialidad
                  </div>

                  <select
                    value={specialtyId}
                    onChange={(e) =>
                      setSpecialtyId(
                        e.target.value
                      )
                    }
                    style={{
                      ...inputStyle,
                      backgroundColor:
                        secondaryBox,
                      color:
                        textColor
                    }}
                  >

                    <option value=''>
                      Seleccionar especialidad
                    </option>

                    {
                      specialties.map(
                        (specialty) => (

                          <option
                            key={specialty.id}
                            value={specialty.id}
                          >
                            {specialty.name}
                          </option>
                        )
                      )
                    }

                  </select>

                </div>

                <button
                  onClick={
                    saveProfile
                  }
                  style={{
                    backgroundColor:
                      '#16a34a',

                    border:
                      'none',

                    borderRadius:
                      '16px',

                    padding:
                      '18px',

                    color:
                      'white',

                    fontWeight:
                      'bold',

                    fontSize:
                      '18px',

                    cursor:
                      'pointer'
                  }}
                >
                  Guardar cambios
                </button>

              </div>

            </div>

            <div
              style={{
                backgroundColor:
                  cardBackground,

                borderRadius:
                  '24px',

                padding:
                  '28px',

                boxShadow:
                  darkMode
                    ? 'none'
                    : '0 4px 18px rgba(15,23,42,0.08)'
              }}
            >

              <h2
                style={{
                  marginBottom:
                    '24px',

                  fontSize:
                    '28px'
                }}
              >
                Desempeño anual
              </h2>

              <div
                style={{
                  display: 'flex',
                  alignItems:
                    'center',
                  gap: '20px'
                }}
              >

                <div
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius:
                      '999px',

                    backgroundColor:
                      getPerformanceColor()
                  }}
                />

                <div
                  style={{
                    fontSize: '22px',
                    fontWeight:
                      'bold'
                  }}
                >
                  {
                    getPerformanceText()
                  }
                </div>

              </div>

              <div
                style={{
                  marginTop: '20px',
                  fontSize: '18px'
                }}
              >
                Retardos acumulados:
                {' '}
                {
                  profile
                    ?.delay_count || 0
                }
              </div>

            </div>

            <div
              style={{
                backgroundColor:
                  cardBackground,

                borderRadius:
                  '24px',

                padding:
                  '28px',

                boxShadow:
                  darkMode
                    ? 'none'
                    : '0 4px 18px rgba(15,23,42,0.08)'
              }}
            >

              <h2
                style={{
                  marginBottom:
                    '24px',

                  fontSize:
                    '28px'
                }}
              >
                Historial de alertas
              </h2>

              <div
                style={{
                  display: 'grid',
                  gap: '18px'
                }}
              >

                {
                  alerts.map(
                    (alert) => (

                      <div
                        key={alert.id}
                        style={{
                          backgroundColor:
                            secondaryBox,

                          borderRadius:
                            '18px',

                          padding:
                            '18px'
                        }}
                      >

                        <div
                          style={{
                            marginBottom:
                              '10px'
                          }}
                        >
                          <strong>
                            Diagnóstico:
                          </strong>{' '}
                          {
                            alert.diagnosis
                          }
                        </div>

                        <div
                          style={{
                            opacity: 0.8
                          }}
                        >
                          {
                            new Date(
                              alert.created_at
                            ).toLocaleString()
                          }
                        </div>

                      </div>
                    )
                  )
                }

              </div>

            </div>

          </div>
        )
      }

    </div>
  )
}

const inputStyle = {

  width: '100%',

  padding: '16px',

  borderRadius: '14px',

  border: 'none',

  fontSize: '18px'
}