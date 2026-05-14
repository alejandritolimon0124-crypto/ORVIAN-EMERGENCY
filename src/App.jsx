import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

import DashboardPage from './pages/DashboardPage'
import DoctorDashboard from './pages/DoctorDashboard'
import DoctorProfilePage from './pages/DoctorProfilePage'

import AdminDashboard from './pages/AdminDashboard'
import RootDashboard from './pages/RootDashboard'

import ProtectedRoute from './components/ProtectedRoute'

export default function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path='/'
          element={<LoginPage />}
        />

        <Route
          path='/register'
          element={<RegisterPage />}
        />

        <Route
          path='/dashboard'
          element={
            <ProtectedRoute
              allowedRoles={[
                'collaborator',
                'admin',
                'owner'
              ]}
            >
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path='/doctor'
          element={
            <ProtectedRoute
              allowedRoles={[
                'doctor'
              ]}
            >
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path='/doctor/profile'
          element={
            <ProtectedRoute
              allowedRoles={[
                'doctor'
              ]}
            >
              <DoctorProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path='/admin'
          element={
            <ProtectedRoute
              allowedRoles={[
                'admin'
              ]}
            >
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path='/root'
          element={
            <ProtectedRoute
              allowedRoles={[
                'owner'
              ]}
            >
              <RootDashboard />
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  )
}