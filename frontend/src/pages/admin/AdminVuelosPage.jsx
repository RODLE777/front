import { useState, useEffect } from 'react'
import { AdminLayout } from '../../layouts/AdminLayout'
import { vueloService } from '../../services/vueloService'
import { Card, CardBody } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Input'
import { Badge, getEstadoVueloBadge } from '../../components/Badge'
import { Table } from '../../components/Table'
import { Modal, ConfirmModal } from '../../components/Modal'
import { useToast } from '../../components/Toast'

export const AdminVuelosPage = () => {
  const [vuelos, setVuelos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [selectedVuelo, setSelectedVuelo] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [filter, setFilter] = useState('')
  const [newStatus, setNewStatus] = useState('')
  const { showToast, ToastComponent } = useToast()

  const [formData, setFormData] = useState({
    id_ruta: '',
    id_avion: '',
    fecha_salida: '',
    fecha_llegada: '',
    estado: 'PROGRAMADO',
    nombre_piloto: '',
    nombre_copiloto: ''
  })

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

  const handleCreateVuelo = async (e) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      await vueloService.crear({
        ...formData,
        id_ruta: parseInt(formData.id_ruta),
        id_avion: parseInt(formData.id_avion),
        fecha_salida: new Date(formData.fecha_salida).toISOString(),
        fecha_llegada: new Date(formData.fecha_llegada).toISOString()
      })
      showToast('Vuelo creado exitosamente', 'success')
      setShowModal(false)
      resetForm()
      loadVuelos()
    } catch (error) {
      showToast('Error al crear el vuelo', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleUpdateStatus = async () => {
    setActionLoading(true)
    try {
      await vueloService.actualizarEstado(selectedVuelo.id_vuelo, newStatus)
      showToast('Estado actualizado', 'success')
      setShowStatusModal(false)
      loadVuelos()
    } catch (error) {
      showToast('Error al actualizar estado', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async () => {
    setActionLoading(true)
    try {
      await vueloService.eliminar(selectedVuelo.id_vuelo)
      showToast('Vuelo eliminado', 'success')
      setShowDeleteModal(false)
      loadVuelos()
    } catch (error) {
      showToast('Error al eliminar el vuelo', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      id_ruta: '',
      id_avion: '',
      fecha_salida: '',
      fecha_llegada: '',
      estado: 'PROGRAMADO',
      nombre_piloto: '',
      nombre_copiloto: ''
    })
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

  const filteredVuelos = vuelos.filter(v => 
    v.origen?.toLowerCase().includes(filter.toLowerCase()) ||
    v.destino?.toLowerCase().includes(filter.toLowerCase()) ||
    v.ciudad_origen?.toLowerCase().includes(filter.toLowerCase()) ||
    v.ciudad_destino?.toLowerCase().includes(filter.toLowerCase())
  )

  const columns = [
    { key: 'id_vuelo', label: 'ID' },
    { 
      key: 'ruta', 
      label: 'Ruta',
      render: (row) => (
        <div>
          <p className="font-medium">{row.ciudad_origen || row.origen} - {row.ciudad_destino || row.destino}</p>
          <p className="text-xs text-slate-500">{row.pais_origen} - {row.pais_destino}</p>
        </div>
      )
    },
    { 
      key: 'fecha_salida', 
      label: 'Salida',
      render: (row) => formatDate(row.fecha_salida)
    },
    { 
      key: 'fecha_llegada', 
      label: 'Llegada',
      render: (row) => formatDate(row.fecha_llegada)
    },
    { 
      key: 'capacidad_pasajeros', 
      label: 'Capacidad'
    },
    { 
      key: 'estado', 
      label: 'Estado',
      render: (row) => (
        <Badge variant={getEstadoVueloBadge(row.estado)}>
          {row.estado}
        </Badge>
      )
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (row) => (
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="secondary"
            onClick={() => { 
              setSelectedVuelo(row); 
              setNewStatus(row.estado); 
              setShowStatusModal(true); 
            }}
          >
            Estado
          </Button>
          <Button 
            size="sm" 
            variant="danger"
            onClick={() => { setSelectedVuelo(row); setShowDeleteModal(true); }}
          >
            Eliminar
          </Button>
        </div>
      )
    }
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Vuelos</h1>
            <p className="text-slate-500 mt-1">Gestion de vuelos del sistema</p>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Buscar..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-48"
            />
            <Button onClick={() => setShowModal(true)}>
              Nuevo Vuelo
            </Button>
          </div>
        </div>

        <Card>
          <CardBody className="p-0">
            <Table 
              columns={columns} 
              data={filteredVuelos} 
              loading={loading}
              emptyMessage="No hay vuelos"
            />
          </CardBody>
        </Card>
      </div>

      {/* Create Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => { setShowModal(false); resetForm(); }} 
        title="Nuevo Vuelo" 
        size="lg"
      >
        <form onSubmit={handleCreateVuelo} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="ID Ruta"
              type="number"
              value={formData.id_ruta}
              onChange={(e) => setFormData(prev => ({ ...prev, id_ruta: e.target.value }))}
              required
            />
            <Input
              label="ID Avion"
              type="number"
              value={formData.id_avion}
              onChange={(e) => setFormData(prev => ({ ...prev, id_avion: e.target.value }))}
              required
            />
            <Input
              label="Fecha Salida"
              type="datetime-local"
              value={formData.fecha_salida}
              onChange={(e) => setFormData(prev => ({ ...prev, fecha_salida: e.target.value }))}
              required
            />
            <Input
              label="Fecha Llegada"
              type="datetime-local"
              value={formData.fecha_llegada}
              onChange={(e) => setFormData(prev => ({ ...prev, fecha_llegada: e.target.value }))}
              required
            />
            <Input
              label="Piloto"
              value={formData.nombre_piloto}
              onChange={(e) => setFormData(prev => ({ ...prev, nombre_piloto: e.target.value }))}
              required
            />
            <Input
              label="Copiloto"
              value={formData.nombre_copiloto}
              onChange={(e) => setFormData(prev => ({ ...prev, nombre_copiloto: e.target.value }))}
              required
            />
          </div>
          <Select
            label="Estado"
            value={formData.estado}
            onChange={(e) => setFormData(prev => ({ ...prev, estado: e.target.value }))}
            options={[
              { value: 'PROGRAMADO', label: 'Programado' },
              { value: 'RETRASADO', label: 'Retrasado' },
              { value: 'CANCELADO', label: 'Cancelado' }
            ]}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancelar
            </Button>
            <Button type="submit" loading={actionLoading}>
              Crear Vuelo
            </Button>
          </div>
        </form>
      </Modal>

      {/* Status Modal */}
      <Modal 
        isOpen={showStatusModal} 
        onClose={() => setShowStatusModal(false)} 
        title="Cambiar Estado del Vuelo" 
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-slate-600">Vuelo #{selectedVuelo?.id_vuelo}</p>
          <Select
            label="Nuevo Estado"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            options={[
              { value: 'PROGRAMADO', label: 'Programado' },
              { value: 'RETRASADO', label: 'Retrasado' },
              { value: 'CANCELADO', label: 'Cancelado' }
            ]}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowStatusModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateStatus} loading={actionLoading}>
              Actualizar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Eliminar Vuelo"
        message={`¿Estas seguro de eliminar el vuelo #${selectedVuelo?.id_vuelo}?`}
        confirmText="Eliminar"
        loading={actionLoading}
      />

      {ToastComponent}
    </AdminLayout>
  )
}
