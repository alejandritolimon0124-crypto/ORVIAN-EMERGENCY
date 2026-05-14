import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function OperationsDashboard() {

  const [alerts, setAlerts] =
    useState([])

  const [, forceUpdate] =
    useState(0)

  const [systemEnabled,
    setSystemEnabled] =
    useState(true)

  useEffect(() => {

    loadAlerts()

    loadSystemStatus()

    const interval =
      setInterval(() => {

        forceUpdate((prev) =>
          prev + 1
        )

      }, 1000)

    const channel = supabase
      .channel(
        'operations-realtime'
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alerts'
        },
        async () => {
          await loadAlerts()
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

      clearInterval(interval)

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

  async function loadAlerts() {

    const { data } = await supabase
      .from('alerts')
      .select(`
        *,
        specialties(name),
        insurers(name),
        profiles!alerts_assigned_to_fkey(full_name)
      `)
      .order('created_at', {
        ascending: false
      })

    setAlerts(data || [])
  }

  const activeAlerts =
    alerts.filter(
      (alert) =>
        alert.status ===
        'pending'
    ).length

  const assignedAlerts =
    alerts.filter(
      (alert) =>
        alert.status ===
        'en_camino'
    ).length

  const expiredAlerts =
    alerts.filter(
      (alert) =>
        alert.status ===
        'expirada'
    ).length

  const concludedAlerts =
    alerts.filter(
      (alert) =>
        alert.status ===
        'concluido'
    ).length

  const assignedWithTime =
    alerts.filter(
      (alert) =>
        alert.assigned_at &&
        alert.created_at
    )

  const averageResponseMinutes =
    assignedWithTime.length > 0
      ? Math.round(
          assignedWithTime.reduce(
            (total, alert) => {

              const created =
                new Date(
                  alert.created_at
                ).getTime()

              const assigned =
                new Date(
                  alert.assigned_at
                ).getTime()

              return (
                total +
                (assigned -
                  created) /
                  60000
              )
            },
            0
          ) /
            assignedWithTime.length
        )
      : 0

  function getPriorityColor(
    priority
  ) {

    switch (priority) {

      case 'emergency':
        return '#dc2626'

      case 'major_urgency':
        return '#ea580c'

      case 'moderate_urgency':
        return '#eab308'

      case 'minor_urgency':
        return '#16a34a'

      case 'priority_case':
        return '#2563eb'

      default:
        return '#6366f1'
    }
  }

  function getStatusBadgeColor(
    status
  ) {

    switch (status) {

      case 'pending':
        return '#ca8a04'

      case 'en_camino':
        return '#16a34a'

      case 'concluido':
        return '#2563eb'

      case 'expirada':
        return '#7f1d1d'

      default:
        return '#374151'
    }
  }

  function translatePriority(
    priority
  ) {

    switch (priority) {

      case 'emergency':
        return '🔴 Emergencia'

      case 'major_urgency':
        return '🟠 Urgencia Mayor'

      case 'moderate_urgency':
        return '🟡 Urgencia Moderada'

      case 'minor_urgency':
        return '🟢 Urgencia Menor'

      case 'priority_case':
        return '🔵 Caso Prioritario'

      default:
        return priority
    }
  }

  function translateStatus(
    status
  ) {

    switch (status) {

      case 'pending':
        return 'Pendiente'

      case 'en_camino':
        return 'En camino'

      case 'concluido':
        return 'Concluido'

      case 'expirada':
        return 'Expirada'

      default:
        return status
    }
  }

  function getRemainingTime(
    expiresAt
  ) {

    const now =
      new Date().getTime()

    const expiration =
      new Date(
        expiresAt
      ).getTime()

    const difference =
      expiration - now

    if (difference <= 0) {

      return 'EXPIRADA'
    }

    const minutes =
      Math.floor(
        difference /
          1000 /
          60
      )

    const seconds =
      Math.floor(
        (difference / 1000) %
          60
      )

    return `${minutes}:${seconds
      .toString()
      .padStart(2, '0')}`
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
          textAlign: 'center',
          marginBottom: '30px',
          fontSize: '42px'
        }}
      >
        Centro Operacional
        ORVIAN
      </h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          marginBottom: '30px'
        }}
      >
        <div
          style={kpiCardStyle}
        >
          <div
            style={kpiLabelStyle}
          >
            Alertas activas
          </div>

          <div
            style={kpiNumberStyle}
          >
            {activeAlerts}
          </div>
        </div>

        <div
          style={kpiCardStyle}
        >
          <div
            style={kpiLabelStyle}
          >
            Médicos en camino
          </div>

          <div
            style={kpiNumberStyle}
          >
            {assignedAlerts}
          </div>
        </div>

        <div
          style={kpiCardStyle}
        >
          <div
            style={kpiLabelStyle}
          >
            Casos expirados
          </div>

          <div
            style={kpiNumberStyle}
          >
            {expiredAlerts}
          </div>
        </div>

        <div
          style={kpiCardStyle}
        >
          <div
            style={kpiLabelStyle}
          >
            Casos concluidos
          </div>

          <div
            style={kpiNumberStyle}
          >
            {concludedAlerts}
          </div>
        </div>

        <div
          style={kpiCardStyle}
        >
          <div
            style={kpiLabelStyle}
          >
            Tiempo promedio
          </div>

          <div
            style={kpiNumberStyle}
          >
            {
              averageResponseMinutes
            }{' '}
            min
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gap: '20px'
        }}
      >
        {alerts.map((alert) => (
          <div
            key={alert.id}
            style={{
              backgroundColor:
                '#111827',
              borderLeft:
                `10px solid ${getPriorityColor(
                  alert.priority
                )}`,
              padding: '20px',
              borderRadius:
                '16px',
              boxShadow:
                '0 10px 30px rgba(0,0,0,0.3)'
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
                  '20px'
              }}
            >
              <h2
                style={{
                  fontSize:
                    '30px'
                }}
              >
                {
                  alert
                    .specialties
                    ?.name
                }
              </h2>

              <div
                style={{
                  display:
                    'flex',
                  gap: '10px',
                  alignItems:
                    'center'
                }}
              >
                <div
                  style={{
                    backgroundColor:
                      getPriorityColor(
                        alert.priority
                      ),
                    padding:
                      '10px 16px',
                    borderRadius:
                      '12px',
                    fontWeight:
                      'bold'
                  }}
                >
                  ⏱️{' '}
                  {getRemainingTime(
                    alert.expires_at
                  )}
                </div>

                <div
                  style={{
                    backgroundColor:
                      getStatusBadgeColor(
                        alert.status
                      ),
                    padding:
                      '10px 16px',
                    borderRadius:
                      '12px',
                    fontWeight:
                      'bold'
                  }}
                >
                  {translateStatus(
                    alert.status
                  )}
                </div>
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
                Diagnóstico:
              </strong>{' '}
              {
                alert.diagnosis
              }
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
                Prioridad:
              </strong>{' '}
              {translatePriority(
                alert.priority
              )}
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
                Tipo:
              </strong>{' '}
              {alert.patient_type ===
              'private'
                ? 'Paciente Particular'
                : 'Paciente con Seguro'}
            </p>

            {alert.patient_type ===
              'insured' && (
              <p
                style={{
                  marginBottom:
                    '12px',
                  fontSize:
                    '18px'
                }}
              >
                <strong>
                  Aseguradora:
                </strong>{' '}
                {
                  alert
                    .insurers
                    ?.name
                }
              </p>
            )}

            <p
              style={{
                fontSize:
                  '18px'
              }}
            >
              <strong>
                Médico asignado:
              </strong>{' '}
              {alert
                .profiles
                ?.full_name ||
                'Sin asignar'}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

const kpiCardStyle = {
  backgroundColor: '#111827',
  padding: '20px',
  borderRadius: '16px',
  boxShadow:
    '0 10px 30px rgba(0,0,0,0.25)'
}

const kpiLabelStyle = {
  fontSize: '15px',
  color: '#cbd5e1',
  marginBottom: '10px'
}

const kpiNumberStyle = {
  fontSize: '34px',
  fontWeight: 'bold'
}