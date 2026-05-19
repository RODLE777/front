import api from './api'

export const vueloService = {
  listarTodos: async () => {
    const response = await api.get('/api/vuelos/')
    return response.data
  },

  buscar: async (origen, destino, fecha) => {
    const response = await api.get('/api/vuelos/buscar', {
      params: { origen, destino, fecha }
    })
    return response.data
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/api/vuelos/${id}`)
    return response.data
  },

  crear: async (vueloData) => {
    const response = await api.post('/api/vuelos/', vueloData)
    return response.data
  },

  eliminar: async (id) => {
    const response = await api.delete(`/api/vuelos/${id}`)
    return response.data
  },

  actualizarEstado: async (id, estado) => {
    const response = await api.patch(`/api/vuelos/${id}/estado`, null, {
      params: { estado }
    })
    return response.data
  }
}
