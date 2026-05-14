import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function DashboardPage() {

  const [darkMode,
    setDarkMode] =
    useState(true)

  const [specialties,
    setSpecialties] =
    useState([])

  const [insurers,
    setInsurers] =
    useState([])

  const [alerts,
    setAlerts] =
    useState([])

  const [selectedSpecialty,
    setSelectedSpecialty] =
    useState('')

  const [alertPriority,
    setAlertPriority] =
    useState('major_urgency')

  const [patientType,
    setPatientType] =
    useState('private')

  const [insurerId,
    setInsurerId] =
    useState('')

  const [diagnosis,
    setDiagnosis] =
    useState('')

  const [notes,
    setNotes] =
    useState('')

  const [loading,
    setLoading] =
    useState(false)

  useEffect(() => {

    loadSpecialties()

    loadInsurers()

    loadAlerts()

    const channel =
      supabase
        .channel(
          'dashboard-alerts'
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'alerts'
          },
          () => {
            loadAlerts()
          }
        )
        .subscribe()

    const timer =
      setInterval(() => {
        setAlerts((prev) => [...prev])
      }, 1000)

    return () => {

      supabase.removeChannel(
        channel
      )

      clearInterval(timer)
    }

  }, [])

  async function loadSpecialties() {

    const { data } =
      await supabase
        .from('specialties')
        .select('*')
        .order('name')

    setSpecialties(
      data || []
    )
  }

  async function loadInsurers() {

    const { data } =
      await supabase
        .from('insurers')
        .select('*')
        .order('name')

    setInsurers(
      data || []
    )
  }

  async function loadAlerts() {

    const { data } =
      await supabase
        .from('alerts')
        .select('*')
        .order(
          'created_at',
          {
            ascending: false
          }
        )

    setAlerts(
      data || []
    )
  }

  function calculateExpiration(
    priority
  ) {

    const now =
      new Date()

    if (
      priority ===
      'emergency'
    ) {
      now.setMinutes(
        now.getMinutes() + 10
      )
    }

    else if (
      priority ===
      'major_urgency'
    ) {
      now.setMinutes(
        now.getMinutes() + 15
      )
    }

    else if (
      priority ===
      'moderate_urgency'
    ) {
      now.setMinutes(
        now.getMinutes() + 20
      )
    }

    else if (
      priority ===
      'minor_urgency'
    ) {
      now.setMinutes(
        now.getMinutes() + 30
      )
    }

    else if (
      priority ===
      'priority_case'
    ) {
      now.setMinutes(
        now.getMinutes() + 45
      )
    }

    return now.toISOString()
  }

  async function createAlert() {

    if (
      !selectedSpecialty ||
      !diagnosis
    ) {

      alert(
        'Completa los campos requeridos'
      )

      return
    }

    setLoading(true)

    const {
      data: { user }
    } = await supabase
      .auth
      .getUser()

    const expiresAt =
      calculateExpiration(
        alertPriority
      )

      const now =
  new Date()

const year =
  String(
    now.getFullYear()
  ).slice(-2)

const month =
  String(
    now.getMonth() + 1
  ).padStart(2, '0')

const day =
  String(
    now.getDate()
  ).padStart(2, '0')

const random =
  Math.floor(
    1000 + Math.random() * 9000
  )

const eventFolio =
  `OEM-${year}${month}${day}-${random}`

    const { error } =
      await supabase
        .from('alerts')
        .insert([
          {

            specialty_id:
              selectedSpecialty,

            priority:
              alertPriority,

            patient_type:
              patientType,

            insurer_id:
              patientType ===
                'insured'
                  ? insurerId
                  : null,

            diagnosis,

            notes,

            status:
              'pending',

            expires_at:
              expiresAt,

            created_by:
              user.id,

            event_folio:
              eventFolio,
          }
        ])

    if (error) {

      console.log(error)

      alert(error.message)

      setLoading(false)

      return
    }

    await loadAlerts()

    setSelectedSpecialty('')
    setDiagnosis('')
    setNotes('')
    setPatientType('private')
    setInsurerId('')

    alert(
      'Alerta emitida correctamente'
    )

    setLoading(false)
  }

  function getSpecialtyName(
    specialtyId
  ) {

    const specialty =
      specialties.find(
        (s) =>
          s.id ===
          specialtyId
      )

    return specialty
      ? specialty.name
      : 'Especialidad'
  }

  function getPriorityColor(
    priority
  ) {

    if (
      priority ===
      'emergency'
    ) return '#dc2626'

    if (
      priority ===
      'major_urgency'
    ) return '#ea580c'

    if (
      priority ===
      'moderate_urgency'
    ) return '#ca8a04'

    if (
      priority ===
      'minor_urgency'
    ) return '#2563eb'

    if (
      priority ===
      'priority_case'
    ) return '#9333ea'

    return '#475569'
  }

  function getPriorityText(
    priority
  ) {

    if (
      priority ===
      'emergency'
    ) return 'EMERGENCIA'

    if (
      priority ===
      'major_urgency'
    ) return 'URGENCIA MAYOR'

    if (
      priority ===
      'moderate_urgency'
    ) return 'URGENCIA MODERADA'

    if (
      priority ===
      'minor_urgency'
    ) return 'URGENCIA MENOR'

    if (
      priority ===
      'priority_case'
    ) return 'CASO PRIORITARIO'

    return priority
  }

  function getRemainingTime(
    expiresAt
  ) {

    const now =
      new Date()

    const expiration =
      new Date(
        expiresAt
      )

    const diff =
      expiration - now

    if (diff <= 0) {
      return '00:00'
    }

    const minutes =
      Math.floor(
        diff / 60000
      )

    const seconds =
      Math.floor(
        (diff % 60000) / 1000
      )

    return `${String(
      minutes
    ).padStart(2, '0')}:${String(
      seconds
    ).padStart(2, '0')}`
  }

  function getOperationalStatus(
  alert
) {

  const now =
    new Date()

  const expiration =
    new Date(
      alert.expires_at
    )

  if (
    expiration < now &&
    alert.status ===
      'pending'
  ) {
    return 'EXPIRADA'
  }

  if (
    alert.status ===
    'resolved'
  ) {
    return 'CONFIRMADA'
  }

  if (
    alert.status ===
    'completed'
  ) {
    return 'CONCLUIDA'
  }

  return 'PENDIENTE'
}

  function getStatusColor(
    alert
  ) {

    const status =
      getOperationalStatus(
        alert
      )

    if (
      status ===
      'CONFIRMADA'
    ) return '#16a34a'

    if (
      status ===
      'CONCLUIDA'
    ) return '#2563eb'

    if (
      status ===
      'EXPIRADA'
    ) return '#dc2626'

    return '#f59e0b'
  }

  const background =
    darkMode
      ? 'linear-gradient(to bottom, #020617, #0f172a)'
      : '#f1f5f9'

  const cardBackground =
    darkMode
      ? '#0f172a'
      : '#ffffff'

  const textColor =
    darkMode
      ? 'white'
      : '#0f172a'

  const secondaryBox =
    darkMode
      ? '#1e293b'
      : '#f1f5f9'

  return (
    <div
      style={{
        minHeight:
          '100vh',

        background,

        color:
          textColor,

        paddingBottom:
          '80px'
      }}
    >

      <div
        style={{
          padding:
            '20px'
        }}
      >

        <div
          style={{
            display:
              'flex',

            justifyContent:
              'space-between',

            alignItems:
              'center',

            marginBottom:
              '20px'
          }}
        >

          <h1
            style={{
              fontSize:
                '40px',

              fontWeight:
                'bold'
            }}
          >
            CENTRAL OPERATIVA ORVIAN
          </h1>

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
                '14px',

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
            {darkMode
              ? '☀️ Claro'
              : '🌙 Oscuro'}
          </button>

        </div>

        <div
          style={{
            backgroundColor:
              cardBackground,

            borderRadius:
              '24px',

            padding:
              '24px',

            display:
              'flex',

            flexDirection:
              'column',

            gap:
              '18px',

            boxShadow:
              darkMode
                ? 'none'
                : '0 4px 18px rgba(15,23,42,0.08)'
          }}
        >

          <select
            value={
              selectedSpecialty
            }
            onChange={(e) =>
              setSelectedSpecialty(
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

            {specialties.map(
              (specialty) => (

                <option
                  key={
                    specialty.id
                  }
                  value={
                    specialty.id
                  }
                >
                  {specialty.name}
                </option>

              )
            )}

          </select>

          <select
            value={
              alertPriority
            }
            onChange={(e) =>
              setAlertPriority(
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

            <option value='emergency'>
              🔴 EMERGENCIA
            </option>

            <option value='major_urgency'>
              🟠 URGENCIA MAYOR
            </option>

            <option value='moderate_urgency'>
              🟡 URGENCIA MODERADA
            </option>

            <option value='minor_urgency'>
              🔵 URGENCIA MENOR
            </option>

            <option value='priority_case'>
              🟣 CASO PRIORITARIO
            </option>

          </select>

          <select
            value={patientType}
            onChange={(e) =>
              setPatientType(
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

            <option value='private'>
              Particular
            </option>

            <option value='insured'>
              Aseguradora
            </option>

          </select>

          {
            patientType ===
              'insured' && (

              <select
                value={insurerId}
                onChange={(e) =>
                  setInsurerId(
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
                  Seleccionar aseguradora
                </option>

                {
                  insurers.map(
                    (insurer) => (

                      <option
                        key={insurer.id}
                        value={insurer.id}
                      >
                        {insurer.name}
                      </option>
                    )
                  )
                }

              </select>
            )
          }

          <input
            placeholder='Diagnóstico'
            value={diagnosis}
            onChange={(e) =>
              setDiagnosis(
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
          />

          <textarea
            placeholder='Observaciones'
            value={notes}
            onChange={(e) =>
              setNotes(
                e.target.value
              )
            }
            style={{
              ...inputStyle,
              minHeight:
                '120px',

              backgroundColor:
                secondaryBox,

              color:
                textColor
            }}
          />

          <button
            onClick={
              createAlert
            }
            disabled={loading}
            style={{
              backgroundColor:
                '#dc2626',

              color:
                'white',

              border:
                'none',

              borderRadius:
                '18px',

              padding:
                '18px',

              fontSize:
                '20px',

              fontWeight:
                'bold',

              cursor:
                'pointer'
            }}
          >
            {loading
              ? 'EMITIENDO...'
              : 'EMITIR ALERTA'}
          </button>

        </div>

      </div>

      <div
        style={{
          padding:
            '0 20px'
        }}
      >

        <h2
          style={{
            fontSize:
              '32px',

            marginBottom:
              '20px',

            fontWeight:
              'bold'
          }}
        >
          MONITOREO OPERACIONAL
        </h2>

        <div
          style={{
            display:
              'grid',

            gap:
              '18px'
          }}
        >

          {alerts.map(
            (alert) => (

              <div
                key={alert.id}
                style={{
                  backgroundColor:
                    cardBackground,

                  borderRadius:
                    '24px',

                  padding:
                    '24px',

                  borderLeft:
                    `8px solid ${getPriorityColor(alert.priority)}`,

                  boxShadow:
                    darkMode
                      ? 'none'
                      : '0 4px 18px rgba(15,23,42,0.08)'
                }}
              >

                <div
                  style={{
                    display:
                      'flex',

                    justifyContent:
                      'space-between',

                    alignItems:
                      'center',

                    marginBottom:
                      '18px'
                  }}
                >

                  <h3
                    style={{
                      fontSize:
                        '28px',

                      fontWeight:
                        'bold'
                    }}
                  >
                    {
                      getSpecialtyName(
                        alert.specialty_id
                      )
                    }
                  </h3>

                  <div
                    style={{
                      color:
                        getPriorityColor(
                          alert.priority
                        ),

                      fontWeight:
                        'bold'
                    }}
                  >
                    {
                      getPriorityText(
                        alert.priority
                      )
                    }
                  </div>

                </div>

                <div
                  style={{
                    display:
                      'flex',

                    gap:
                      '14px',

                    marginBottom:
                      '18px'
                  }}
                >

                  <div
                    style={{
                      backgroundColor:
                        getStatusColor(
                          alert
                        ),

                      color:
                        'white',

                      padding:
                        '10px 18px',

                      borderRadius:
                        '14px',

                      fontWeight:
                        'bold'
                    }}
                  >
                    {
                      getOperationalStatus(
                        alert
                      )
                    }
                  </div>

                  <div
                    style={{
                      backgroundColor:
                        secondaryBox,

                      color:
                        textColor,

                      padding:
                        '10px 18px',

                      borderRadius:
                        '14px',

                      fontWeight:
                        'bold',

                      border:
                        darkMode
                          ? 'none'
                          : '1px solid #cbd5e1'
                    }}
                  >
                    ⏱ {
                      getRemainingTime(
                        alert.expires_at
                      )
                    }
                  </div>

                </div>

                                <div
                  style={{
                    marginBottom:
                      '10px'
                  }}
                >
                  <strong>
                    Folio:
                  </strong>{' '}
                  {alert.event_folio || '-'}
                </div>

                <div
                  style={{
                    marginBottom:
                      '10px'
                  }}
                >
                  <strong>
                    Diagnóstico:
                  </strong>{' '}
                  {alert.diagnosis}
                </div>

                <div
                  style={{
                    marginBottom:
                      '10px'
                  }}
                >
                  <strong>
                    Tipo:
                  </strong>{' '}
                  {
                    alert.patient_type ===
                    'insured'
                      ? 'Aseguradora'
                      : 'Particular'
                  }
                </div>

                <div>
                  <strong>
                    Observaciones:
                  </strong>{' '}
                  {alert.notes || '-'}
                </div>

              </div>

            )
          )}

        </div>

      </div>

    </div>
  )
}

const inputStyle = {

  width:
    '100%',

  padding:
    '16px',

  borderRadius:
    '14px',

  border:
    '1px solid #cbd5e1',

  fontSize:
    '18px'
}