import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function DoctorDashboard() {

  const navigate =
    useNavigate()

  const [alerts,
    setAlerts] =
    useState([])

  const [loading,
    setLoading] =
    useState(true)

  const [userProfile,
    setUserProfile] =
    useState(null)

  const [specialty,
    setSpecialty] =
    useState(null)

  const [nipModalOpen,
    setNipModalOpen] =
    useState(false)

  const [confirmationNip,
    setConfirmationNip] =
    useState('')

  const [confirming,
    setConfirming] =
    useState(false)

  const [selectedAlert,
    setSelectedAlert] =
    useState(null)

  const lastAlertIdRef =
    useRef(null)

  const audioRef =
    useRef(null)

  useEffect(() => {

    audioRef.current =
      new Audio('/sounds/alert.mp3')

    audioRef.current.volume = 1

    loadDoctorPanel()

    document.addEventListener(
      'click',
      unlockAudio,
      {
        once: true
      }
    )

    const channel =
      supabase
        .channel(
          `doctor-alerts-${crypto.randomUUID()}`
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'alerts'
          },
          () => {
            loadDoctorPanel(true)
          }
        )
        .subscribe()

    const timer =
      setInterval(() => {

        setAlerts(prev => [...prev])

      }, 1000)

    return () => {

      document.removeEventListener(
        'click',
        unlockAudio
      )

      supabase.removeChannel(
        channel
      )

      clearInterval(timer)
    }

  }, [])

  async function unlockAudio() {

    try {

      if (audioRef.current) {

        await audioRef.current.play()

        audioRef.current.pause()

        audioRef.current.currentTime = 0
      }

    } catch (error) {

      console.log(
        'Audio pendiente de interacción del usuario'
      )
    }
  }

  async function playAlertSound() {

    try {

      if (audioRef.current) {

        audioRef.current.currentTime = 0

        await audioRef.current.play()
      }

    } catch (error) {

      console.log(
        'El navegador bloqueó el sonido hasta que haya interacción del usuario'
      )
    }
  }

  async function loadDoctorPanel(
    fromRealtime = false
  ) {

    if (!fromRealtime) {

      setLoading(true)
    }

    const {
      data: { user }
    } = await supabase
      .auth
      .getUser()

    if (!user) {

      if (!fromRealtime) {

        setLoading(false)
      }

      return
    }

    const { data: profile } =
      await supabase
        .from('profiles')
        .select('*')
        .eq(
          'id',
          user.id
        )
        .single()

    setUserProfile(
      profile
    )

    if (
      profile?.is_active === false
    ) {

      setAlerts([])

      if (!fromRealtime) {

        setLoading(false)
      }

      return
    }

    if (!profile?.specialty_id) {

      setAlerts([])

      if (!fromRealtime) {

        setLoading(false)
      }

      return
    }

    const { data: specialtyData } =
      await supabase
        .from('specialties')
        .select('*')
        .eq(
          'id',
          profile.specialty_id
        )
        .single()

    setSpecialty(
      specialtyData
    )

    const { data: alertsData } =
      await supabase
        .from('alerts')
        .select(`
          *,
          insurers (
            name
          )
        `)
        .eq(
          'specialty_id',
          profile.specialty_id
        )
        .eq(
          'status',
          'pending'
        )
        .order(
          'created_at',
          {
            ascending: false
          }
        )

    if (
      alertsData &&
      alertsData.length > 0
    ) {

      const newestAlert =
        alertsData[0]

      if (
        fromRealtime &&
        newestAlert.id !==
          lastAlertIdRef.current
      ) {

        playAlertSound()
      }

      lastAlertIdRef.current =
        newestAlert.id

      setAlerts(
        alertsData
      )

    }

    else {

      setAlerts([])
    }

    if (!fromRealtime) {

      setLoading(false)
    }
  }

  function openConfirmModal(
  alertItem
) {

  setConfirmationNip('')

  setSelectedAlert(
    alertItem
  )

  setTimeout(() => {

    setConfirmationNip('')

  }, 50)

  setNipModalOpen(true)
}

  async function confirmAlertWithNip() {

    if (
      !selectedAlert ||
      !userProfile
    ) {

      return
    }

    if (
      confirmationNip !==
      userProfile.nip
    ) {

      window.alert(
        'NIP incorrecto'
      )

      return
    }

    setConfirming(true)

    const {
      data: { user }
    } = await supabase
      .auth
      .getUser()

    const now =
      new Date()

    const createdAt =
      new Date(
        selectedAlert.created_at
      )

    const responseTimeSeconds =
      Math.floor(
        (now - createdAt) / 1000
      )

    const { error } =
      await supabase
        .from('alerts')
        .update({

          status:
            'resolved',

          assigned_to:
            user.id,

          assigned_at:
            now.toISOString(),

          response_time_seconds:
            responseTimeSeconds
        })
        .eq(
          'id',
          selectedAlert.id
        )

    if (error) {

      console.log(error)

      window.alert(
        error.message
      )

      setConfirming(false)

      return
    }

    setNipModalOpen(false)

    setConfirmationNip('')

    setSelectedAlert(null)

    setConfirming(false)

    await loadDoctorPanel()
  }

  function getRemainingTime(
    alert
  ) {

    if (
      !alert?.expires_at
    ) {

      return '00:00'
    }

    const now =
      new Date()

    const expiration =
      new Date(
        alert.expires_at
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

  return (

    <div
      style={{
        minHeight: '100vh',

        background:
          'linear-gradient(to bottom, #020617, #0f172a)',

        padding: '24px',

        color: 'white'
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
            '30px'
        }}
      >

        <div>

          <h1
            style={{
              fontSize: '40px',
              marginBottom: '6px'
            }}
          >
            PANEL MÉDICO
          </h1>

          <div
            style={{
              opacity: 0.8
            }}
          >
            {
              specialty?.name ||
              'Especialidad'
            }
          </div>

        </div>

        <button
          onClick={() =>
            navigate(
              '/doctor/profile'
            )
          }
          style={{
            padding:
              '14px 20px',

            borderRadius:
              '14px',

            border: 'none',

            backgroundColor:
              '#6366f1',

            color: 'white',

            fontWeight:
              'bold',

            cursor:
              'pointer'
          }}
        >
          Mi Perfil
        </button>

      </div>

      {
        loading && (

          <div>
            Cargando alertas...
          </div>
        )
      }

      {
        !loading &&
        !userProfile?.specialty_id && (

          <div
            style={{
              backgroundColor:
                '#111827',

              borderRadius:
                '24px',

              padding:
                '30px',

              textAlign:
                'center'
            }}
          >
            Primero selecciona tu especialidad en Mi Perfil.
          </div>
        )
      }

      {
        !loading &&
        userProfile?.specialty_id &&
        alerts.length === 0 && (

          <div
            style={{
              backgroundColor:
                '#111827',

              borderRadius:
                '24px',

              padding:
                '30px',

              textAlign:
                'center'
            }}
          >
            No hay alertas pendientes para tu especialidad.
          </div>
        )
      }

      {
        !loading &&
        alerts.map(alert => (

          <div
            key={alert.id}
            style={{
              backgroundColor:
                '#111827',

              borderRadius:
                '28px',

              padding:
                '28px',

              borderLeft:
                `10px solid ${getPriorityColor(alert.priority)}`,

              boxShadow:
                '0 10px 30px rgba(0,0,0,0.35)',

              marginBottom:
                '22px'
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

              <div
                style={{
                  fontSize: '28px',
                  fontWeight: 'bold'
                }}
              >
                {
                  getPriorityText(
                    alert.priority
                  )
                }
              </div>

              <div
                style={{
                  backgroundColor:
                    '#1e293b',

                  padding:
                    '12px 18px',

                  borderRadius:
                    '14px',

                  fontWeight:
                    'bold'
                }}
              >
                ⏱ {
                  getRemainingTime(alert)
                }
              </div>

            </div>

            <div
              style={{
                display: 'grid',
                gap: '16px'
              }}
            >

              <div>

                <strong>
                  Folio:
                </strong>{' '}

                {
                  alert.event_folio || '-'
                }

              </div>

              <div>

                <strong>
                  Tipo de paciente:
                </strong>{' '}

                {
                  alert.patient_type ===
                  'insured'
                    ? 'Aseguradora'
                    : 'Particular'
                }

              </div>

              {
                alert.patient_type ===
                  'insured' && (

                  <div>

                    <strong>
                      Aseguradora:
                    </strong>{' '}

                    {
                      alert.insurers?.name ||
                      '-'
                    }

                  </div>
                )
              }

              <div>

                <strong>
                  Diagnóstico:
                </strong>{' '}

                {
                  alert.diagnosis
                }

              </div>

              <div>

                <strong>
                  Observaciones:
                </strong>{' '}

                {
                  alert.notes || '-'
                }

              </div>

            </div>

            <button
              onClick={() =>
                openConfirmModal(
                  alert
                )
              }
              style={{
                width: '100%',

                marginTop:
                  '30px',

                padding:
                  '18px',

                borderRadius:
                  '18px',

                border:
                  'none',

                backgroundColor:
                  '#16a34a',

                color:
                  'white',

                fontWeight:
                  'bold',

                fontSize:
                  '20px',

                cursor:
                  'pointer'
              }}
            >
              CONFIRMAR ATENCIÓN
            </button>

          </div>
        ))
      }

      {
        nipModalOpen && (

          <div
            style={{
              position:
                'fixed',

              inset: 0,

              backgroundColor:
                'rgba(0,0,0,0.75)',

              display:
                'flex',

              justifyContent:
                'center',

              alignItems:
                'center',

              padding:
                '20px',

              zIndex:
                9999
            }}
          >

            <div
              style={{
                width:
                  '100%',

                maxWidth:
                  '420px',

                backgroundColor:
                  '#111827',

                borderRadius:
                  '24px',

                padding:
                  '28px',

                color:
                  'white'
              }}
            >

              <h2
                style={{
                  fontSize:
                    '28px',

                  marginBottom:
                    '16px'
                }}
              >
                Confirmar atención
              </h2>

              <p
                style={{
                  opacity:
                    0.8,

                  marginBottom:
                    '20px'
                }}
              >
                Ingresa tu NIP para confirmar la atención.
              </p>

                <div
  style={{
    display:
      'flex',

    justifyContent:
      'center',

    gap:
      '12px',

    marginBottom:
      '18px'
  }}
>

  {
    [0, 1, 2, 3].map(
      (index) => (

        <input
          key={index}
          type='text'
          inputMode='numeric'
          maxLength={1}
          autoComplete='off'
          value={
            confirmationNip[index] || ''
          }
          onChange={(e) => {

            const value =
              e.target.value
                .replace(/\D/g, '')

            if (!value) return

            const newNip =
              confirmationNip
                .split('')

            newNip[index] =
              value

            setConfirmationNip(
              newNip.join('')
                .slice(0, 4)
            )

            const next =
              document.getElementById(
                `nip-${index + 1}`
              )

            if (next) {

              next.focus()
            }
          }}
          id={`nip-${index}`}
          style={{
            width:
              '64px',

            height:
              '72px',

            borderRadius:
              '14px',

            border:
              'none',

            fontSize:
              '34px',

            textAlign:
              'center',

            backgroundColor:
              'white',

            color:
              '#111827',

            outline:
              'none'
          }}
        />
      )
    )
  }

</div>
              <button
                onClick={
                  confirmAlertWithNip
                }
                disabled={
                  confirming
                }
                style={{
                  width:
                    '100%',

                  padding:
                    '18px',

                  borderRadius:
                    '16px',

                  border:
                    'none',

                  backgroundColor:
                    '#16a34a',

                  color:
                    'white',

                  fontSize:
                    '18px',

                  fontWeight:
                    'bold',

                  cursor:
                    'pointer',

                  marginBottom:
                    '12px'
                }}
              >
                {
                  confirming
                    ? 'CONFIRMANDO...'
                    : 'CONFIRMAR CON NIP'
                }
              </button>

              <button
                onClick={() => {

                  setNipModalOpen(false)

                  setConfirmationNip('')

                  setSelectedAlert(null)

                }}
                style={{
                  width:
                    '100%',

                  padding:
                    '16px',

                  borderRadius:
                    '16px',

                  border:
                    'none',

                  backgroundColor:
                    '#374151',

                  color:
                    'white',

                  fontSize:
                    '16px',

                  fontWeight:
                    'bold',

                  cursor:
                    'pointer'
                }}
              >
                CANCELAR
              </button>

            </div>

          </div>
        )
      }

    </div>
  )
}