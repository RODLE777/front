import api from './api'

export const pasajeroService = {
  crear: async (pasajeroData) => {
    const response = await api.post('/api/pasajeros', pasajeroData)
    return response.data
  },

  actualizar: async (id, pasajeroData) => {
    const response = await api.put(`/api/pasajeros/${id}`, pasajeroData)
    return response.data
  },

  eliminar: async (id) => {
    const response = await api.delete(`/api/pasajeros/${id}`)
    return response.data
  },

  listarMisPasajeros: async () => {
    const response = await api.get('/api/pasajeros/mis-pasajeros')
    return response.data
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/api/pasajeros/${id}`)
    return response.data
  },

  // Admin endpoints
  listarTodos: async () => {
    const response = await api.get('/api/pasajeros/admin/todos')
    return response.data
  },

  listarPorUsuario: async (usuarioId) => {
    const response = await api.get(`/api/pasajeros/admin/usuario/${usuarioId}`)
    return response.data
  }
}
