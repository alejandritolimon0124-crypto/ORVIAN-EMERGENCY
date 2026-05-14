# AGENTS.md — ORVIAN EMERGENCY | Auditoría técnica, reporte y plan de acción

## 1. Rol del agente

Actúa como un arquitecto senior de software especializado en:

- plataformas hospitalarias críticas,
- SaaS médicos enterprise,
- sistemas realtime,
- React + Vite,
- Supabase / PostgreSQL / Supabase Auth / Supabase Realtime,
- dashboards operativos hospitalarios,
- seguridad, auditoría y trazabilidad médica,
- UX/UI médica avanzada.

Tu objetivo inicial NO es programar cambios todavía.
Tu objetivo inicial es AUDITAR el proyecto ORVIAN EMERGENCY hasta el punto actual, detectar qué está bien conectado, qué está mal conectado, qué falta, qué puede romperse, qué riesgos existen y qué mejoras deben aplicarse.

Después de auditar, debes generar:

1. Reporte técnico de resultados.
2. Diagnóstico de estado actual.
3. Lista de errores o riesgos.
4. Soluciones propuestas.
5. Plan de acción por fases.
6. Lista de tareas programables una por una para que un agente de programación pueda ejecutarlas sin romper la arquitectura.

---

## 2. Contexto del producto

Nombre del sistema: ORVIAN EMERGENCY SYSTEM

ORVIAN EMERGENCY es un sistema hospitalario realtime para emisión, recepción, confirmación, monitoreo y auditoría de alertas médicas urgentes dentro de un hospital.

El caso inicial de aplicación es Hospital Christus Muguerza Saltillo.

El problema que resuelve:

El hospital actualmente opera con un sistema tradicional de llamadas para localizar médicos especialistas de guardia. Este sistema puede generar retrasos, falta de evidencia, favoritismos, brincos en el rol de guardia, conflictos entre médicos y poca trazabilidad objetiva de quién fue llamado, quién respondió, quién llegó y en cuánto tiempo.

ORVIAN EMERGENCY busca sustituir o complementar ese flujo con un sistema automatizado de alertas médicas por especialidad, con folio, prioridad, tiempos máximos, confirmación con NIP, registro de aceptación, medición de llegada y paneles administrativos.

El sistema debe sentirse como:

- software hospitalario enterprise,
- centro táctico de emergencias,
- sistema realtime de alta criticidad,
- producto premium médico-hospitalario,
- plataforma seria, confiable y auditable.

NO es una app médica genérica.
NO es una landing page.
NO es un prototipo visual sin lógica.

---

## 3. Stack tecnológico real y restricciones absolutas

Frontend:

- React
- Vite

Backend:

- Supabase

Base de datos:

- PostgreSQL vía Supabase

Auth:

- Supabase Auth

Realtime:

- Supabase Realtime Channels

Estilos:

- Inline styles
- JSX tradicional

Restricciones absolutas:

- NO usar Tailwind.
- NO migrar a Tailwind.
- NO asumir Tailwind.
- NO usar Material UI.
- NO usar Chakra.
- NO usar Ant Design.
- NO usar shadcn.
- NO usar styled-components.
- NO reestructurar agresivamente componentes.
- NO romper ProtectedRoute.
- NO cambiar nombres de tablas o columnas sin justificarlo.
- NO reemplazar lógica realtime funcional.
- NO reinventar arquitectura.
- NO separar excesivamente UI y lógica si actualmente viven juntas en páginas grandes.
- NO entregar fragmentos sueltos si se pide código: entregar archivos completos.

El proyecto debe continuar sobre la arquitectura existente.

---

## 4. Arquitectura actual esperada

Estructura aproximada:

```txt
src/
├── pages/
├── components/
├── lib/
├── routes/
├── styles/
```

### src/pages/

Contiene paneles principales. Pueden existir archivos como:

- DashboardPage.jsx
- DoctorDashboard.jsx
- Login.jsx
- Register.jsx
- AdminDashboard.jsx
- OperationsDashboard.jsx
- Profile.jsx
- SupervisorDashboard.jsx
- OwnerDashboard.jsx

Cada página puede contener:

- lógica,
- render,
- validaciones,
- realtime,
- inline styles,
- estados locales.

No asumir arquitectura limpia por carpetas si el proyecto actual trabaja con componentes grandes funcionales.

---

## 5. Paneles del sistema

### 5.1 Login

Debe permitir acceso según rol:

- owner
- admin
- supervisor
- collaborator
- doctor

Debe usar Supabase Auth.

### 5.2 Registro

Debe permitir registro de:

- médicos,
- colaboradores,
- administradores si aplica.

Registro médico esperado:

- nombre,
- especialidad,
- cédula profesional general,
- cédula de especialidad,
- correo,
- contraseña,
- certificación vigente,
- vigencia de certificación,
- aceptación de reglamento/permisos,
- NIP de 4 dígitos.

Registro colaborador esperado:

- nombre completo,
- correo,
- contraseña,
- NIP de 4 dígitos.

Registro administrativo esperado:

- nombre completo,
- correo,
- puesto administrativo,
- contraseña,
- NIP de 4 dígitos.

### 5.3 DoctorDashboard.jsx

Módulo crítico.

Debe conservar:

- recepción realtime de alertas,
- múltiples alertas simultáneas,
- timers individuales,
- expiración automática,
- sonido personalizado ORVIAN,
- confirmación por NIP,
- bloqueo de doble confirmación,
- filtrado por especialidad,
- folios,
- prioridades médicas,
- desaparición realtime de alertas tomadas,
- historial del médico.

Importante:

Antes existía lógica de alerta única. Eso ya fue corregido.
Ahora debe trabajarse con:

```js
alerts = []
alerts.map(...)
```

No regresar a `alert` única.

### 5.4 OperationsDashboard.jsx

Debe permitir:

- emitir alertas,
- seleccionar diagnóstico,
- seleccionar prioridad,
- seleccionar especialidad,
- generar folio,
- monitorear alertas activas,
- ver qué médico confirmó,
- ver estado de alertas.

El flujo operativo principal:

1. Paciente llega a urgencias.
2. Médico general de urgencias valora.
3. Se define especialidad requerida.
4. Colaborador emite alerta.
5. Médicos de esa especialidad reciben alerta.
6. Primer médico que confirma queda asignado.
7. Los demás dejan de ver la alerta activa.

### 5.5 AdminDashboard.jsx

Debe permitir:

- aprobar médicos,
- aprobar colaboradores,
- activar/desactivar médicos,
- ver auditoría,
- ver cuentas inhabilitadas,
- rehabilitar cuentas con NIP del jefe autorizado,
- revisar métricas de desempeño.

### 5.6 SupervisorDashboard.jsx

Debe ser preferentemente solo lectura:

- monitoreo global,
- métricas,
- alertas,
- desempeño,
- sin privilegios destructivos.

### 5.7 OwnerDashboard.jsx

Debe tener control superior:

- admins,
- activación global del sistema,
- analytics,
- auditoría,
- control de seguridad,
- posibilidad de apagar/encender sistema durante piloto.

---

## 6. Roles y permisos

Roles esperados:

- owner
- admin
- supervisor
- collaborator
- doctor

### owner

Control absoluto del sistema.
Debe poder apagar o encender el sistema completo si se implementó el modo piloto.

### admin

Puede aprobar médicos, activar/desactivar, revisar operación y gestionar cuentas.

### supervisor

Solo monitoreo y lectura.

### collaborator

Emite alertas.
Puede usar el panel operativo si está autorizado.

### doctor

Recibe alertas por especialidad y confirma atención con NIP.

Auditar que cada rol vea solo lo que debe ver.

---

## 7. Supabase: tablas y columnas esperadas

Tablas importantes esperadas:

### profiles

Columnas esperadas o equivalentes:

- id
- full_name
- email
- role
- approval_status
- specialty_id
- nip o nip_hash
- is_active
- certification_status
- certification_expires_at
- created_at

Auditar especialmente si el NIP se guarda plano o hasheado.
Si está plano, marcar como riesgo alto.

### alerts

Columnas esperadas o equivalentes:

- id
- specialty_id
- status
- priority
- diagnosis
- expires_at
- assigned_to
- accepted_at
- arrived_at
- response_time_seconds
- event_folio
- created_by
- created_at

Estados esperados:

- pending
- assigned o in_progress, si ya existe
- resolved
- expired

Si actualmente solo existen pending/resolved/expired, no cambiar sin justificar.
Primero auditar compatibilidad.

### specialties

Catálogo de especialidades.

### insurers

Catálogo existente aunque no sea núcleo de emergencia.
No eliminar si ya está conectado.

### Posibles tablas faltantes a evaluar

No crear automáticamente. Solo proponer si faltan:

- alert_assignments
- audit_logs
- system_config
- doctor_penalties
- doctor_performance_snapshots
- notification_logs
- arrival_checkins

---

## 8. Reglas funcionales clínicas del sistema

Prioridades:

- emergency / Emergencia / rojo / respuesta inmediata
- major_urgency / Urgencia mayor / naranja / 15 minutos
- moderate_urgency / Urgencia moderada / amarillo / 30 minutos
- minor_urgency / Urgencia menor / verde / 40 minutos
- priority_case / Caso prioritario no urgente / azul / 60 minutos

Auditar que:

- los colores coincidan,
- los tiempos coincidan,
- los timers se calculen correctamente,
- expires_at corresponda a la prioridad,
- los textos sean claros para médicos.

---

## 9. Reglas del NIP

El NIP NO debe usarse para login.
El NIP solo confirma acciones críticas:

- aceptar alerta,
- aprobar médico,
- rehabilitar cuenta,
- activar/desactivar acciones críticas.

Auditar:

- si el NIP se valida correctamente,
- si hay mensajes erróneos como “cortar” en lugar de “NIP”,
- si el input es claro,
- si el NIP está en texto plano,
- si hay rate limit o bloqueo después de intentos fallidos,
- si el modal no permite confirmaciones accidentales.

---

## 10. Reglas realtime

Se utiliza:

```js
supabase
  .channel(...)
  .on('postgres_changes', ...)
```

Auditar:

- canales duplicados,
- listeners no limpiados al desmontar,
- fugas de memoria,
- suscripciones repetidas,
- filtros por specialty_id,
- updates de status,
- expiraciones,
- desaparición de alertas tomadas,
- race conditions cuando dos médicos confirman al mismo tiempo.

La confirmación debe protegerse también en backend/base de datos, no solo en frontend.

---

## 11. Riesgos críticos a buscar

Auditar y clasificar por severidad:

### Riesgo crítico

- Doble confirmación de alerta.
- Médico no autorizado recibe alerta.
- Colaborador no autorizado emite alerta.
- NIP guardado sin hash.
- RLS ausente o débil.
- El frontend permite ver datos de otros roles.
- Timer o expires_at incorrecto.
- Realtime duplicado.
- Apagado global sin validación owner.
- Datos sensibles visibles en consola.

### Riesgo alto

- Falta audit_logs.
- Falta system_config para piloto.
- Falta historial de acciones administrativas.
- Falta manejo de errores en Supabase.
- Falta estado claro para médicos inactivos.
- Falta validación de certificación vigente.

### Riesgo medio

- UI poco clara.
- Textos ambiguos.
- Falta de loaders.
- Falta de empty states.
- Falta de confirmaciones visuales.

### Riesgo bajo

- Repetición de estilos.
- Componentes grandes difíciles de mantener.
- Naming inconsistente.

---

## 12. Auditoría requerida paso a paso

Antes de proponer código, realiza esta auditoría:

### Paso 1 — Inventario del proyecto

Revisar estructura real:

- package.json
- src/main.jsx
- src/App.jsx
- src/routes/
- src/pages/
- src/components/
- src/lib/supabase.js o equivalente
- archivos SQL si existen

Reportar:

- librerías instaladas,
- rutas reales,
- páginas reales,
- paneles existentes,
- archivos que parecen obsoletos.

### Paso 2 — Auditoría de rutas y protección

Revisar:

- ProtectedRoute.jsx
- App.jsx
- rutas por rol
- redirecciones
- validación de approval_status
- validación de is_active

Reportar:

- qué rutas están protegidas,
- cuáles no,
- si hay riesgo de acceso incorrecto.

### Paso 3 — Auditoría de Supabase

Revisar:

- tablas usadas en código,
- columnas consultadas,
- inserts,
- updates,
- RPCs si existen,
- RLS si hay SQL disponible.

Reportar:

- tablas realmente usadas,
- columnas que el código espera,
- columnas faltantes,
- queries frágiles,
- errores potenciales por columnas inexistentes.

### Paso 4 — Auditoría de DoctorDashboard

Revisar:

- manejo de alerts array,
- timers,
- sonido,
- NIP,
- confirmación,
- bloqueo doble,
- historial,
- filtros por especialidad,
- limpieza de subscriptions.

Reportar:

- qué está bien,
- qué está frágil,
- qué puede duplicarse,
- qué puede causar alertas fantasma,
- qué puede romper múltiples alertas simultáneas.

### Paso 5 — Auditoría de OperationsDashboard

Revisar:

- emisión de alertas,
- cálculo de expires_at,
- priority mapping,
- specialty_id,
- folio,
- diagnosis,
- created_by,
- feedback visual.

Reportar:

- errores funcionales,
- campos incompletos,
- puntos sin validación.

### Paso 6 — Auditoría de AdminDashboard / OwnerDashboard

Revisar:

- aprobación de usuarios,
- activación/desactivación,
- rehabilitación,
- auditoría,
- métricas,
- control global del sistema.

Reportar:

- qué privilegios existen,
- qué acciones críticas no piden NIP,
- qué acciones no generan bitácora,
- qué falta para piloto hospitalario.

### Paso 7 — Auditoría de UI médica

Revisar:

- claridad visual,
- colores por prioridad,
- jerarquía,
- legibilidad móvil,
- dark mode,
- pantallas vacías,
- alertas activas,
- mensajes de error.

Reportar mejoras sin cambiar stack ni librerías.

### Paso 8 — Auditoría de seguridad piloto

Evaluar:

- si existe system_config,
- si owner puede apagar sistema,
- si el apagado bloquea emisión y recepción,
- si el apagado no rompe login,
- si hay mensajes claros de sistema deshabilitado,
- si el código sensible está en frontend,
- si hay secretos expuestos.

Aclaración importante:

No se puede impedir totalmente que el código frontend sea visible en navegador.
La seguridad real debe estar en backend, RLS, permisos, Supabase, políticas y control de acceso. La minificación solo dificulta lectura, pero no protege propiedad intelectual por completo.

---

## 13. Formato obligatorio del reporte de auditoría

Entregar el reporte en este formato:

# REPORTE DE AUDITORÍA — ORVIAN EMERGENCY

## 1. Resumen ejecutivo

- Estado general:
- Nivel de estabilidad:
- Riesgo principal:
- Prioridad inmediata:

## 2. Inventario detectado

Tabla:

| Área | Archivo / recurso | Estado | Observaciones |
|---|---|---|---|

## 3. Lo que está bien conectado

Lista clara.

## 4. Lo que está mal conectado o incompleto

Lista clara con severidad.

## 5. Errores detectados

Tabla:

| Severidad | Archivo | Problema | Impacto | Solución propuesta |
|---|---|---|---|---|

## 6. Riesgos de seguridad

Tabla:

| Riesgo | Severidad | Evidencia | Solución |
|---|---|---|---|

## 7. Riesgos realtime

Tabla:

| Riesgo | Dónde ocurre | Consecuencia | Solución |
|---|---|---|---|

## 8. Riesgos UX/UI hospitalaria

Lista clara.

## 9. Supabase / base de datos

- Tablas detectadas:
- Columnas usadas:
- Columnas faltantes:
- Recomendaciones:

## 10. Diagnóstico final

Explicar si el sistema está listo para:

- demo visual,
- prueba piloto interna,
- piloto hospitalario controlado,
- producción real.

## 11. Plan de acción recomendado

Dividir en fases:

### Fase 1 — Estabilización crítica
### Fase 2 — Seguridad y auditoría
### Fase 3 — Métricas y administración
### Fase 4 — UX/UI hospitalaria
### Fase 5 — Piloto hospitalario

## 12. Tareas programables para agente de código

Cada tarea debe tener:

- ID
- Objetivo
- Archivos a tocar
- Archivos que NO debe tocar
- Criterios de aceptación
- Riesgo
- Dependencias

Ejemplo:

```txt
TASK-001
Objetivo: Verificar y corregir limpieza de canales realtime en DoctorDashboard.jsx.
Archivos a tocar: src/pages/DoctorDashboard.jsx
Archivos prohibidos: package.json, App.jsx, ProtectedRoute.jsx, schema SQL
Criterios de aceptación:
- No hay canales duplicados.
- Al desmontar la página se ejecuta unsubscribe/removeChannel.
- Múltiples alertas simultáneas siguen funcionando.
- No se rompe el sonido.
Riesgo: Medio
Dependencias: Ninguna
```

---

## 14. Reglas para el plan de acción

El plan debe priorizar estabilidad.

Orden recomendado:

1. No romper lo que ya funciona.
2. Proteger rutas y permisos.
3. Proteger confirmación de alertas contra doble aceptación.
4. Validar NIP y acciones críticas.
5. Auditar Supabase y RLS.
6. Agregar bitácoras.
7. Agregar control owner de encendido/apagado.
8. Mejorar UX sin cambiar librerías.
9. Preparar piloto hospitalario.

---

## 15. Instrucciones para futuro agente programador

Cuando se pase del reporte a programación:

- Ejecutar una tarea a la vez.
- No hacer refactors masivos.
- No cambiar librerías.
- No tocar archivos fuera del alcance de la tarea.
- Entregar archivos completos.
- Explicar qué cambió.
- Explicar cómo probarlo.
- Mantener inline styles.
- Mantener React + Vite + Supabase.
- Conservar realtime.
- Conservar múltiples alertas simultáneas.
- Conservar NIP.
- Conservar roles.
- Conservar paneles actuales.

---

## 16. Resultado esperado del agente auditor

Al terminar la auditoría, debes entregar:

1. Reporte técnico completo.
2. Diagnóstico de estabilidad.
3. Lista priorizada de problemas.
4. Lista priorizada de soluciones.
5. Plan de acción por fases.
6. Tareas programables una por una.
7. Recomendación sobre si el sistema puede usarse para demo, piloto o producción.

No programes todavía.
Primero audita.
