import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LoadingScreen } from '../components/Spinner'

// Auth pages
import { LoginPage } from '../pages/auth/LoginPage'
import { RegisterPage } from '../pages/auth/RegisterPage'

// Cliente pages
import { VuelosPage } from '../pages/cliente/VuelosPage'
import { MisReservasPage } from '../pages/cliente/MisReservasPage'
import { MisPasajerosPage } from '../pages/cliente/MisPasajerosPage'

// Admin pages
import { DashboardPage } from '../pages/admin/DashboardPage'
import { UsuariosPage } from '../pages/admin/UsuariosPage'
import { AdminVuelosPage } from '../pages/admin/AdminVuelosPage'
import { AdminReservacionesPage } from '../pages/admin/AdminReservacionesPage'
import { AdminPagosPage } from '../pages/admin/AdminPagosPage'
import { AdminPasajerosPage } from '../pages/admin/AdminPasajerosPage'

// Protected Route wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.rol)) {
    // Redirect to appropriate dashboard based on role
    if (user?.rol === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />
    }
    return <Navigate to="/cliente/vuelos" replace />
  }

  return children
}

// Public Route wrapper (redirects authenticated users)
const PublicRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  if (isAuthenticated) {
    if (user?.rol === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />
    }
    return <Navigate to="/cliente/vuelos" replace />
  }

  return children
}

const AppRouter = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        } 
      />
      <Route 
        path="/registro" 
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        } 
      />

      {/* Cliente routes */}
      <Route 
        path="/cliente/vuelos" 
        element={
          <ProtectedRoute allowedRoles={['CLIENTE']}>
            <VuelosPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cliente/mis-reservas" 
        element={
          <ProtectedRoute allowedRoles={['CLIENTE']}>
            <MisReservasPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cliente/mis-pasajeros" 
        element={
          <ProtectedRoute allowedRoles={['CLIENTE']}>
            <MisPasajerosPage />
          </ProtectedRoute>
        } 
      />

      {/* Admin routes */}
      <Route 
        path="/admin/dashboard" 
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <DashboardPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/usuarios" 
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <UsuariosPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/vuelos" 
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminVuelosPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/reservaciones" 
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminReservacionesPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/pagos" 
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminPagosPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/pasajeros" 
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminPasajerosPage />
          </ProtectedRoute>
        } 
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default AppRouter
