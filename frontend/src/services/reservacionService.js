import api from './api'

export const reservacionService = {
  crear: async (reservacionData) => {
    const response = await api.post('/api/reservas/', reservacionData)
    return response.data
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/api/reservas/${id}`)
    return response.data
  },

  listarTodas: async () => {
    const response = await api.get('/api/reservas/')
    return response.data
  },

  listarPorPasajero: async (idPasajero) => {
    const response = await api.get(`/api/reservas/pasajero/${idPasajero}`)
    return response.data
  },

  cancelar: async (id) => {
    const response = await api.delete(`/api/reservas/${id}`)
    return response.data
  },

  confirmar: async (id) => {
    const response = await api.post(`/api/reservas/${id}/confirmar`)
    return response.data
  }
}
