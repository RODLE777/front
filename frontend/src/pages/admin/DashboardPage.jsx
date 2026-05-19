import { useState, useEffect } from 'react'
import { AdminLayout } from '../../layouts/AdminLayout'
import { adminService } from '../../services/adminService'
import { Card, CardBody, CardHeader } from '../../components/Card'
import { Spinner } from '../../components/Spinner'
import { useToast } from '../../components/Toast'

export const DashboardPage = () => {
  const [stats, setStats] = useState(null)
  const [ocupacion, setOcupacion] = useState(null)
  const [reservasPorEstado, setReservasPorEstado] = useState(null)
  const [topRutas, setTopRutas] = useState(null)
  const [loading, setLoading] = useState(true)
  const { showToast, ToastComponent } = useToast()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const [statsData, ocupacionData, reservasData, rutasData] = await Promise.all([
        adminService.obtenerEstadisticasGenerales(),
        adminService.obtenerOcupacionPromedio(),
        adminService.obtenerReservacionesPorEstado(),
        adminService.obtenerTopRutas(5)
      ])
      setStats(statsData)
      setOcupacion(ocupacionData)
      setReservasPorEstado(reservasData)
      setTopRutas(rutasData)
    } catch (error) {
      showToast('Error al cargar el dashboard', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-96">
          <Spinner size="lg" />
        </div>
      </AdminLayout>
    )
  }

  const statCards = [
    { label: 'Total Vuelos', value: stats?.totalVuelos || 0, icon: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8', color: 'bg-blue-500' },
    { label: 'Total Reservaciones', value: stats?.totalReservaciones || 0, icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', color: 'bg-green-500' },
    { label: 'Total Usuarios', value: stats?.totalUsuarios || 0, icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', color: 'bg-purple-500' },
    { label: 'Total Pasajeros', value: stats?.totalPasajeros || 0, icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', color: 'bg-amber-500' },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Resumen general del sistema</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, index) => (
            <Card key={index}>
              <CardBody className="flex items-center gap-4">
                <div className={`${stat.color} p-3 rounded-xl`}>
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ocupacion Promedio */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-slate-900">Ocupacion Promedio</h3>
            </CardHeader>
            <CardBody>
              <div className="flex items-center justify-center py-6">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="12"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${(ocupacion?.ocupacionPromedio || 0) * 4.4} 440`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold text-slate-900">
                      {ocupacion?.ocupacionPromedio?.toFixed(1) || 0}%
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Reservaciones por Estado */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-slate-900">Reservaciones por Estado</h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {reservasPorEstado && Object.entries(reservasPorEstado).map(([estado, cantidad]) => {
                  const colors = {
                    'PENDIENTE': 'bg-yellow-500',
                    'CONFIRMADA': 'bg-green-500',
                    'CANCELADA': 'bg-red-500'
                  }
                  const total = Object.values(reservasPorEstado).reduce((a, b) => a + b, 0)
                  const percentage = total > 0 ? (cantidad / total) * 100 : 0
                  
                  return (
                    <div key={estado}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700">{estado}</span>
                        <span className="text-sm text-slate-500">{cantidad}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div 
                          className={`${colors[estado] || 'bg-slate-500'} h-2 rounded-full transition-all`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Top Rutas */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-slate-900">Rutas con Mayor Demanda</h3>
          </CardHeader>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Ruta</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Reservaciones</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Popularidad</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topRutas && Object.entries(topRutas).map(([ruta, cantidad], index) => {
                    const maxCantidad = Math.max(...Object.values(topRutas))
                    const percentage = maxCantidad > 0 ? (cantidad / maxCantidad) * 100 : 0
                    
                    return (
                      <tr key={ruta} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold">
                              {index + 1}
                            </span>
                            <span className="font-medium text-slate-900">{ruta}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">{cantidad}</td>
                        <td className="px-6 py-4">
                          <div className="w-full max-w-32 bg-slate-100 rounded-full h-2">
                            <div 
                              className="bg-primary-500 h-2 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>
      {ToastComponent}
    </AdminLayout>
  )
}
