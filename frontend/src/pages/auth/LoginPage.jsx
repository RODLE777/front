import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { useToast } from '../../components/Toast'

export const LoginPage = () => {
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { login } = useAuth()
  const navigate = useNavigate()
  const { showToast, ToastComponent } = useToast()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.username.trim()) newErrors.username = 'El usuario es requerido'
    if (!formData.password) newErrors.password = 'La contrasena es requerida'
    if (formData.password && formData.password.length < 8) {
      newErrors.password = 'La contrasena debe tener al menos 8 caracteres'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const userData = await login(formData.username, formData.password)
      showToast('Inicio de sesion exitoso', 'success')
      
      // Redirect based on role
      if (userData.rol === 'ADMIN') {
        navigate('/admin/dashboard')
      } else {
        navigate('/cliente/vuelos')
      }
    } catch (error) {
      showToast('Usuario o contrasena incorrectos', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">AeroTickets</h1>
            <p className="text-slate-500 mt-1">Inicia sesion en tu cuenta</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Usuario"
              name="username"
              type="text"
              placeholder="Ingresa tu usuario"
              value={formData.username}
              onChange={handleChange}
              error={errors.username}
            />

            <Input
              label="Contrasena"
              name="password"
              type="password"
              placeholder="Ingresa tu contrasena"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            <Button
              type="submit"
              className="w-full"
              loading={loading}
            >
              Iniciar Sesion
            </Button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            No tienes cuenta?{' '}
            <Link to="/registro" className="font-medium text-primary-600 hover:text-primary-700">
              Registrate aqui
            </Link>
          </p>
        </div>
      </div>
      {ToastComponent}
    </div>
  )
}
