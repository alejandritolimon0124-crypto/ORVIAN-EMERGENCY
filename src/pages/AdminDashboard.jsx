import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminDashboard() {

  const [doctors, setDoctors] =
    useState([])

  const [loading, setLoading] =
    useState(true)

  const [systemEnabled,
    setSystemEnabled] =
    useState(true)

  const [selectedDoctor,
    setSelectedDoctor] =
    useState(null)

  const [showApprovalModal,
    setShowApprovalModal] =
    useState(false)

  const [chiefNip,
    setChiefNip] =
    useState('')

  useEffect(() => {

    loadDoctors()

    loadSystemStatus()

    const channel = supabase
      .channel(
        'admin-doctors-realtime'
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        async () => {
          await loadDoctors()
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'system_config'
        },
        async () => {
          await loadSystemStatus()
        }
      )
      .subscribe()

    return () => {

      supabase.removeChannel(
        channel
      )
    }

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

  async function loadDoctors() {

    setLoading(true)

    const { data } = await supabase
      .from('profiles')
      .select(`
        *
      `)
      .eq('role', 'doctor')
      .order('created_at', {
        ascending: false
      })

    setDoctors(data || [])

    setLoading(false)
  }

  async function toggleAlerts(
    doctorId,
    currentValue
  ) {

    if (!systemEnabled) {

      alert(
        'ORVIAN se encuentra deshabilitado'
      )

      return
    }

    await supabase
      .from('profiles')
      .update({
        alerts_enabled:
          !currentValue
      })
      .eq('id', doctorId)

    await loadDoctors()
  }

  async function approveDoctor() {

    const {
      data: { user }
    } = await supabase.auth.getUser()

    const { data: profile } =
      await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (!profile) {

      alert(
        'Perfil no encontrado'
      )

      return
    }

    if (
      profile.role !==
        'admin' &&
      profile.role !==
        'owner'
    ) {

      alert(
        'Solo administración puede aprobar médicos'
      )

      return
    }

    if (
      profile.nip !==
      chiefNip
    ) {

      alert(
        'NIP incorrecto'
      )

      return
    }

    await supabase
      .from('profiles')
      .update({
        approval_status:
          'approved'
      })
      .eq(
        'id',
        selectedDoctor.id
      )

    alert(
      'Médico aprobado correctamente'
    )

    setShowApprovalModal(
      false
    )

    setChiefNip('')

    setSelectedDoctor(null)

    await loadDoctors()
  }

  function getStatusColor(
    enabled
  ) {

    return enabled
      ? '#16a34a'
      : '#dc2626'
  }

  function getStatusText(
    enabled
  ) {

    return enabled
      ? 'ACTIVO'
      : 'SUSPENDIDO'
  }

  if (!systemEnabled) {

    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor:
            '#020617',
          display: 'flex',
          justifyContent:
            'center',
          alignItems: 'center',
          color: 'white',
          padding: '30px'
        }}
      >
        <div
          style={{
            backgroundColor:
              '#111827',
            padding: '50px',
            borderRadius: '24px',
            textAlign: 'center',
            maxWidth: '600px',
            width: '100%'
          }}
        >
          <h1
            style={{
              fontSize: '46px',
              marginBottom: '20px',
              color: '#dc2626'
            }}
          >
            ORVIAN
            DESHABILITADO
          </h1>

          <p
            style={{
              fontSize: '22px'
            }}
          >
            El sistema fue
            suspendido por
            administración.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor:
          '#0f172a',
        padding: '30px',
        color: 'white'
      }}
    >
      <h1
        style={{
          fontSize: '42px',
          textAlign: 'center',
          marginBottom: '30px'
        }}
      >
        Panel Administrativo
        ORVIAN
      </h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px'
        }}
      >
        {loading && (
          <div>
            Cargando médicos...
          </div>
        )}

        {!loading &&
          doctors.map(
            (doctor) => (
              <div
                key={doctor.id}
                style={{
                  backgroundColor:
                    '#111827',
                  borderRadius:
                    '20px',
                  padding: '24px',
                  boxShadow:
                    '0 10px 30px rgba(0,0,0,0.35)'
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
                  <h2
                    style={{
                      fontSize:
                        '24px'
                    }}
                  >
                    {doctor.full_name ||
                      'Médico'}
                  </h2>

                  <div
                    style={{
                      backgroundColor:
                        getStatusColor(
                          doctor.alerts_enabled
                        ),
                      padding:
                        '10px 16px',
                      borderRadius:
                        '12px',
                      fontWeight:
                        'bold'
                    }}
                  >
                    {getStatusText(
                      doctor.alerts_enabled
                    )}
                  </div>
                </div>

                <p
                  style={{
                    marginBottom:
                      '12px',
                    fontSize:
                      '18px'
                  }}
                >
                  <strong>
                    Especialidad:
                  </strong>{' '}
                  {doctor.specialty ||
                    'No asignada'}
                </p>

                <p
                  style={{
                    marginBottom:
                      '12px',
                    fontSize:
                      '18px'
                  }}
                >
                  <strong>
                    Correo:
                  </strong>{' '}
                  {doctor.email}
                </p>

                <p
                  style={{
                    marginBottom:
                      '12px',
                    fontSize:
                      '18px'
                  }}
                >
                  <strong>
                    Status aprobación:
                  </strong>{' '}
                  {doctor.approval_status}
                </p>

                {doctor.approval_status !==
                  'approved' && (
                  <button
                    onClick={() => {

                      setSelectedDoctor(
                        doctor
                      )

                      setShowApprovalModal(
                        true
                      )
                    }}
                    style={{
                      marginTop:
                        '10px',
                      width: '100%',
                      padding:
                        '16px',
                      borderRadius:
                        '14px',
                      border: 'none',
                      backgroundColor:
                        '#2563eb',
                      color: 'white',
                      fontWeight:
                        'bold',
                      fontSize:
                        '16px',
                      cursor:
                        'pointer'
                    }}
                  >
                    APROBAR MÉDICO
                  </button>
                )}

                <button
                  onClick={() =>
                    toggleAlerts(
                      doctor.id,
                      doctor.alerts_enabled
                    )
                  }
                  style={{
                    marginTop:
                      '20px',
                    width: '100%',
                    padding:
                      '18px',
                    borderRadius:
                      '16px',
                    border: 'none',
                    backgroundColor:
                      doctor.alerts_enabled
                        ? '#dc2626'
                        : '#16a34a',
                    color: 'white',
                    fontWeight:
                      'bold',
                    fontSize:
                      '18px',
                    cursor:
                      'pointer'
                  }}
                >
                  {doctor.alerts_enabled
                    ? 'DESACTIVAR ALERTAS'
                    : 'ACTIVAR ALERTAS'}
                </button>
              </div>
            )
          )}
      </div>

      {showApprovalModal && (
        <div
          style={{
            position:
              'fixed',
            inset: 0,
            backgroundColor:
              'rgba(0,0,0,0.8)',
            display: 'flex',
            justifyContent:
              'center',
            alignItems:
              'center',
            zIndex: 9999
          }}
        >
          <div
            style={{
              backgroundColor:
                '#111827',
              padding: '40px',
              borderRadius:
                '20px',
              width: '90%',
              maxWidth:
                '400px'
            }}
          >
            <h2
              style={{
                marginBottom:
                  '20px',
                textAlign:
                  'center'
              }}
            >
              CONFIRMAR APROBACIÓN
            </h2>

            <input
              type='password'
              maxLength={4}
              value={chiefNip}
              onChange={(e) =>
                setChiefNip(
                  e.target.value
                )
              }
              placeholder='NIP ADMINISTRADOR'
              style={{
                width: '100%',
                padding:
                  '18px',
                borderRadius:
                  '14px',
                border: 'none',
                fontSize:
                  '24px',
                textAlign:
                  'center',
                marginBottom:
                  '20px'
              }}
            />

            <button
              onClick={
                approveDoctor
              }
              style={{
                width: '100%',
                padding:
                  '18px',
                borderRadius:
                  '14px',
                border: 'none',
                backgroundColor:
                  '#16a34a',
                color: 'white',
                fontWeight:
                  'bold',
                fontSize:
                  '20px',
                cursor:
                  'pointer'
              }}
            >
              APROBAR MÉDICO
            </button>
          </div>
        </div>
      )}
    </div>
  )
}