import { useState, useEffect } from 'react'
import { ClienteLayout } from '../../layouts/ClienteLayout'
import { vueloService } from '../../services/vueloService'
import { Card, CardBody } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { Badge, getEstadoVueloBadge } from '../../components/Badge'
import { Spinner } from '../../components/Spinner'
import { Modal } from '../../components/Modal'
import { useToast } from '../../components/Toast'
import { useNavigate } from 'react-router-dom'

export const VuelosPage = () => {
  const [vuelos, setVuelos] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedVuelo, setSelectedVuelo] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [filters, setFilters] = useState({ origen: '', destino: '', fecha: '' })
  const { showToast, ToastComponent } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    loadVuelos()
  }, [])

  const loadVuelos = async () => {
    setLoading(true)
    try {
      const data = await vueloService.listarTodos()
      setVuelos(data)
    } catch (error) {
      showToast('Error al cargar los vuelos', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!filters.origen || !filters.destino || !filters.fecha) {
      loadVuelos()
      return
    }
    setLoading(true)
    try {
      const fecha = new Date(filters.fecha).toISOString()
      const data = await vueloService.buscar(filters.origen, filters.destino, fecha)
      setVuelos(data)
    } catch (error) {
      showToast('Error en la busqueda', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleClearFilters = () => {
    setFilters({ origen: '', destino: '', fecha: '' })
    loadVuelos()
  }

  const handleReservar = (vuelo) => {
    setSelectedVuelo(vuelo)
    setShowModal(true)
  }

  const goToReservation = () => {
    navigate('/cliente/mis-reservas', { state: { vueloId: selectedVuelo.id_vuelo } })
    setShowModal(false)
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <ClienteLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buscar Vuelos</h1>
          <p className="text-slate-500 mt-1">Encuentra y reserva tu proximo vuelo</p>
        </div>

        {/* Search filters */}
        <Card>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input
                label="Origen"
                placeholder="Ciudad de origen"
                value={filters.origen}
                onChange={(e) => setFilters(prev => ({ ...prev, origen: e.target.value }))}
              />
              <Input
                label="Destino"
                placeholder="Ciudad de destino"
                value={filters.destino}
                onChange={(e) => setFilters(prev => ({ ...prev, destino: e.target.value }))}
              />
              <Input
                label="Fecha"
                type="date"
                value={filters.fecha}
                onChange={(e) => setFilters(prev => ({ ...prev, fecha: e.target.value }))}
              />
              <div className="flex items-end gap-2">
                <Button onClick={handleSearch} className="flex-1">
                  Buscar
                </Button>
                <Button variant="secondary" onClick={handleClearFilters}>
                  Limpiar
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Flights list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : vuelos.length === 0 ? (
          <Card>
            <CardBody className="text-center py-12">
              <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              <h3 className="text-lg font-medium text-slate-900">No se encontraron vuelos</h3>
              <p className="text-slate-500 mt-1">Intenta con otros criterios de busqueda</p>
            </CardBody>
          </Card>
        ) : (
          <div className="grid gap-4">
            {vuelos.map((vuelo) => (
              <Card key={vuelo.id_vuelo} className="hover:shadow-md transition-shadow">
                <CardBody>
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-3">
                        <Badge variant={getEstadoVueloBadge(vuelo.estado)}>
                          {vuelo.estado}
                        </Badge>
                        <span className="text-sm text-slate-500">Vuelo #{vuelo.id_vuelo}</span>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-slate-900">{vuelo.ciudad_origen || vuelo.origen}</p>
                          <p className="text-sm text-slate-500">{vuelo.pais_origen}</p>
                          <p className="text-sm font-medium text-primary-600 mt-1">
                            {formatDate(vuelo.fecha_salida)}
                          </p>
                        </div>
                        <div className="flex-1 flex items-center justify-center">
                          <div className="flex items-center gap-2 text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-primary-500"></div>
                            <div className="flex-1 h-px bg-slate-300 min-w-16"></div>
                            <svg className="w-5 h-5 text-primary-600" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                            </svg>
                            <div className="flex-1 h-px bg-slate-300 min-w-16"></div>
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          </div>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-slate-900">{vuelo.ciudad_destino || vuelo.destino}</p>
                          <p className="text-sm text-slate-500">{vuelo.pais_destino}</p>
                          <p className="text-sm font-medium text-green-600 mt-1">
                            {formatDate(vuelo.fecha_llegada)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-right">
                        <p className="text-sm text-slate-500">Capacidad</p>
                        <p className="font-semibold text-slate-900">{vuelo.capacidad_pasajeros} asientos</p>
                      </div>
                      <Button 
                        onClick={() => handleReservar(vuelo)}
                        disabled={vuelo.estado === 'CANCELADO' || vuelo.estado === 'Cancelado'}
                      >
                        Reservar
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Detalles del Vuelo" size="lg">
        {selectedVuelo && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500">Origen</p>
                <p className="font-semibold">{selectedVuelo.ciudad_origen || selectedVuelo.origen}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Destino</p>
                <p className="font-semibold">{selectedVuelo.ciudad_destino || selectedVuelo.destino}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Salida</p>
                <p className="font-semibold">{formatDate(selectedVuelo.fecha_salida)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Llegada</p>
                <p className="font-semibold">{formatDate(selectedVuelo.fecha_llegada)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Piloto</p>
                <p className="font-semibold">{selectedVuelo.nombre_piloto}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Copiloto</p>
                <p className="font-semibold">{selectedVuelo.nombre_copiloto}</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cerrar
              </Button>
              <Button onClick={goToReservation}>
                Ir a Reservar
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {ToastComponent}
    </ClienteLayout>
  )
}
