import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { useToast } from '../../components/Toast'

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    rol: 'CLIENTE'
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { register } = useAuth()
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
    if (formData.username.length < 4) newErrors.username = 'El usuario debe tener al menos 4 caracteres'
    if (!formData.email.trim()) newErrors.email = 'El email es requerido'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El formato del email no es valido'
    }
    if (!formData.password) newErrors.password = 'La contrasena es requerida'
    if (formData.password.length < 8) {
      newErrors.password = 'La contrasena debe tener al menos 8 caracteres'
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contrasenas no coinciden'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const userData = await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        rol: formData.rol,
        activo: true
      })
      showToast('Registro exitoso', 'success')
      
      if (userData.rol === 'ADMIN') {
        navigate('/admin/dashboard')
      } else {
        navigate('/cliente/vuelos')
      }
    } catch (error) {
      showToast('Error al registrar. El usuario o email ya existe.', 'error')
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
            <h1 className="text-2xl font-bold text-slate-900">Crear Cuenta</h1>
            <p className="text-slate-500 mt-1">Registrate para comenzar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Usuario"
              name="username"
              type="text"
              placeholder="Elige un nombre de usuario"
              value={formData.username}
              onChange={handleChange}
              error={errors.username}
            />

            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="tu@email.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />

            <Input
              label="Contrasena"
              name="password"
              type="password"
              placeholder="Minimo 8 caracteres"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            <Input
              label="Confirmar Contrasena"
              name="confirmPassword"
              type="password"
              placeholder="Repite tu contrasena"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
            />

            <Button
              type="submit"
              className="w-full"
              loading={loading}
            >
              Crear Cuenta
            </Button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">
              Inicia sesion
            </Link>
          </p>
        </div>
      </div>
      {ToastComponent}
    </div>
  )
}
