import api from './api'

export const pagoService = {
  procesar: async (pagoData) => {
    const response = await api.post('/api/pagos/procesar', pagoData)
    return response.data
  },

  consultarPorReserva: async (idReservacion) => {
    const response = await api.get(`/api/pagos/reserva/${idReservacion}`)
    return response.data
  },

  listarTodos: async () => {
    const response = await api.get('/api/pagos/')
    return response.data
  }
}
