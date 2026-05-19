import api from './api'

export const adminService = {
  // Reportes
  obtenerEstadisticasGenerales: async () => {
    const response = await api.get('/api/admin/reportes/estadisticas-generales')
    return response.data
  },

  obtenerOcupacionPromedio: async () => {
    const response = await api.get('/api/admin/reportes/ocupacion-promedio')
    return response.data
  },

  obtenerReservacionesPorEstado: async () => {
    const response = await api.get('/api/admin/reportes/reservaciones-por-estado')
    return response.data
  },

  obtenerTopRutas: async (limit = 5) => {
    const response = await api.get('/api/admin/reportes/top-rutas', {
      params: { limit }
    })
    return response.data
  },

  obtenerOcupacionPorVuelo: async (idVuelo) => {
    const response = await api.get(`/api/admin/reportes/ocupacion-vuelo/${idVuelo}`)
    return response.data
  },

  // Usuarios
  listarUsuarios: async () => {
    const response = await api.get('/api/admin/usuarios')
    return response.data
  },

  obtenerUsuario: async (id) => {
    const response = await api.get(`/api/admin/usuarios/${id}`)
    return response.data
  },

  cambiarEstadoUsuario: async (id, activo) => {
    const response = await api.patch(`/api/admin/usuarios/${id}/estado`, null, {
      params: { activo }
    })
    return response.data
  },

  eliminarUsuario: async (id) => {
    const response = await api.delete(`/api/admin/usuarios/${id}`)
    return response.data
  },

  actualizarUsuario: async (id, usuarioData) => {
    const response = await api.put(`/api/admin/usuarios/${id}`, usuarioData)
    return response.data
  }
}
