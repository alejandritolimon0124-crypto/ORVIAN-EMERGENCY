import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function RegisterPage() {

  const [userType, setUserType] = useState('doctor')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nip, setNip] = useState('')
  const [cellphone, setCellphone] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [specialties, setSpecialties] = useState([])
  const [medicalLicense, setMedicalLicense] = useState('')
  const [specialtyLicense, setSpecialtyLicense] = useState('')
  const [boardCertified, setBoardCertified] = useState(false)
  const [boardExpirationYear, setBoardExpirationYear] = useState('')
  const [acceptedRules, setAcceptedRules] = useState(false)
  const [acceptedPermissions, setAcceptedPermissions] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {

    async function loadSpecialties() {

      const { data } = await supabase
        .from('specialties')
        .select('*')
        .order('name', { ascending: true })

      setSpecialties(data || [])
    }

    loadSpecialties()

  }, [])

  async function registerUser(e) {

    e.preventDefault()

    if (nip.length !== 4) {

      alert('El NIP debe ser de 4 dígitos')

      return
    }

    if (
      userType === 'doctor' &&
      (!acceptedRules || !acceptedPermissions)
    ) {

      alert(
        'Debes aceptar reglamento y permisos'
      )

      return
    }

    try {

      setLoading(true)

      const {
        data,
        error
      } = await supabase.auth.signUp({

        email,
        password

      })

      if (error) {

        alert(error.message)

        setLoading(false)

        return
      }

      const user = data.user

      if (!user) {

        alert(
          'No se pudo crear usuario'
        )

        setLoading(false)

        return
      }

      let role = userType

      const profileData = {

        id:
          user.id,

        full_name:
          fullName,

        email,

        role,

        nip,

        cellphone,

        alerts_enabled:
          true
      }

      if (userType === 'doctor') {

        profileData.specialty =
          selectedSpecialty

        profileData.medical_license =
          medicalLicense

        profileData.specialty_license =
          specialtyLicense

        profileData.board_certified =
          boardCertified

        profileData.board_expiration_year =
          boardExpirationYear
            ? Number(boardExpirationYear)
            : null

        profileData.accepted_rules =
          acceptedRules

        profileData.accepted_permissions =
          acceptedPermissions

        profileData.approval_status =
          'pendiente_aprobacion'
      }

      if (userType === 'collaborator') {

        profileData.approval_status =
          'pendiente_aprobacion'
      }

      const {
        error: profileError
      } = await supabase
        .from('profiles')
        .upsert([profileData])

      if (profileError) {

        alert(profileError.message)

        setLoading(false)

        return
      }

      alert(
        'Registro creado correctamente'
      )

      setFullName('')
      setEmail('')
      setPassword('')
      setNip('')
      setCellphone('')
      setSelectedSpecialty('')
      setMedicalLicense('')
      setSpecialtyLicense('')
      setBoardCertified(false)
      setBoardExpirationYear('')
      setAcceptedRules(false)
      setAcceptedPermissions(false)

      setLoading(false)

    } catch (error) {

      console.log(error)

      alert('Error inesperado')

      setLoading(false)
    }
  }

  return (

    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0f172a',
        color: 'white',
        padding: '40px'
      }}
    >

      <div
        style={{
          maxWidth: '700px',
          margin: '0 auto',
          backgroundColor: '#111827',
          padding: '30px',
          borderRadius: '20px'
        }}
      >

        <h1
          style={{
            textAlign: 'center',
            marginBottom: '30px',
            fontSize: '42px'
          }}
        >
          Registro ORVIAN
        </h1>

        <form
          onSubmit={registerUser}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px'
          }}
        >

          <select
            value={userType}
            onChange={e =>
              setUserType(
                e.target.value
              )
            }
            style={inputStyle}
          >

            <option value='doctor'>
              Médico
            </option>

            <option value='collaborator'>
              Colaborador
            </option>

          </select>

          <input
            placeholder='Nombre completo'
            value={fullName}
            onChange={e =>
              setFullName(
                e.target.value
              )
            }
            required
            style={inputStyle}
          />

          <input
            type='email'
            placeholder='Correo electrónico'
            value={email}
            onChange={e =>
              setEmail(
                e.target.value
              )
            }
            required
            style={inputStyle}
          />

          <input
            type='password'
            placeholder='Contraseña'
            value={password}
            onChange={e =>
              setPassword(
                e.target.value
              )
            }
            required
            style={inputStyle}
          />

          <input
            type='password'
            maxLength={4}
            placeholder='NIP 4 dígitos'
            value={nip}
            onChange={e =>
              setNip(
                e.target.value
              )
            }
            required
            style={inputStyle}
          />

          {userType === 'doctor' && (

            <>

              <input
                placeholder='Celular'
                value={cellphone}
                onChange={e =>
                  setCellphone(
                    e.target.value
                  )
                }
                required
                style={inputStyle}
              />

              <select
                value={selectedSpecialty}
                onChange={e =>
                  setSelectedSpecialty(
                    e.target.value
                  )
                }
                required
                style={inputStyle}
              >

                <option value=''>
                  Selecciona especialidad
                </option>

                {specialties.map(s => (

                  <option
                    key={s.id}
                    value={s.name}
                  >
                    {s.name}
                  </option>

                ))}

              </select>

              <input
                placeholder='Cédula medicina general'
                value={medicalLicense}
                onChange={e =>
                  setMedicalLicense(
                    e.target.value
                  )
                }
                required
                style={inputStyle}
              />

              <input
                placeholder='Cédula especialidad'
                value={specialtyLicense}
                onChange={e =>
                  setSpecialtyLicense(
                    e.target.value
                  )
                }
                required
                style={inputStyle}
              />

              <label style={checkStyle}>

                <input
                  type='checkbox'
                  checked={boardCertified}
                  onChange={e =>
                    setBoardCertified(
                      e.target.checked
                    )
                  }
                />

                Cuenta con certificación vigente del consejo

              </label>

              {boardCertified && (

                <input
                  type='number'
                  placeholder='Año vencimiento consejo'
                  value={boardExpirationYear}
                  onChange={e =>
                    setBoardExpirationYear(
                      e.target.value
                    )
                  }
                  required
                  style={inputStyle}
                />

              )}

              <label style={checkStyle}>

                <input
                  type='checkbox'
                  checked={acceptedRules}
                  onChange={e =>
                    setAcceptedRules(
                      e.target.checked
                    )
                  }
                />

                Acepto reglamento de urgencias

              </label>

              <label style={checkStyle}>

                <input
                  type='checkbox'
                  checked={acceptedPermissions}
                  onChange={e =>
                    setAcceptedPermissions(
                      e.target.checked
                    )
                  }
                />

                Acepto permisos necesarios para funcionamiento de aplicación

              </label>

            </>

          )}

          <button
            type='submit'
            disabled={loading}
            style={{
              padding: '18px',
              borderRadius: '14px',
              border: 'none',
              backgroundColor: '#6366f1',
              color: 'white',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >

            {loading
              ? 'CREANDO...'
              : 'CREAR REGISTRO'}

          </button>

        </form>

      </div>

    </div>
  )
}

const inputStyle = {

  width: '100%',

  padding: '16px',

  borderRadius: '12px',

  border: 'none',

  fontSize: '18px'
}

const checkStyle = {

  display: 'flex',

  gap: '12px',

  alignItems: 'center',

  fontSize: '16px'
}