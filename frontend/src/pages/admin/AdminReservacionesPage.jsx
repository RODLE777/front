import { useState, useEffect } from 'react'
import { AdminLayout } from '../../layouts/AdminLayout'
import { reservacionService } from '../../services/reservacionService'
import { Card, CardBody } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Input'
import { Badge, getEstadoReservaBadge } from '../../components/Badge'
import { Table } from '../../components/Table'
import { ConfirmModal } from '../../components/Modal'
import { useToast } from '../../components/Toast'

export const AdminReservacionesPage = () => {
  const [reservaciones, setReservaciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedReserva, setSelectedReserva] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [filter, setFilter] = useState('')
  const [estadoFilter, setEstadoFilter] = useState('')
  const { showToast, ToastComponent } = useToast()

  useEffect(() => {
    loadReservaciones()
  }, [])

  const loadReservaciones = async () => {
    setLoading(true)
    try {
      const data = await reservacionService.listarTodas()
      setReservaciones(data)
    } catch (error) {
      showToast('Error al cargar las reservaciones', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmar = async () => {
    setActionLoading(true)
    try {
      await reservacionService.confirmar(selectedReserva.id_reservacion)
      showToast('Reservacion confirmada', 'success')
      setShowConfirmModal(false)
      loadReservaciones()
    } catch (error) {
      showToast('Error al confirmar', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancelar = async () => {
    setActionLoading(true)
    try {
      await reservacionService.cancelar(selectedReserva.id_reservacion)
      showToast('Reservacion cancelada', 'success')
      setShowCancelModal(false)
      loadReservaciones()
    } catch (error) {
      showToast('Error al cancelar', 'error')
    } finally {
      setActionLoading(false)
    }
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

  const filteredReservaciones = reservaciones.filter(r => {
    const matchesText = 
      r.nombre_pasajero?.toLowerCase().includes(filter.toLowerCase()) ||
      r.apellido_pasajero?.toLowerCase().includes(filter.toLowerCase()) ||
      r.pasaporte_pasajero?.toLowerCase().includes(filter.toLowerCase()) ||
      r.origen?.toLowerCase().includes(filter.toLowerCase()) ||
      r.destino?.toLowerCase().includes(filter.toLowerCase())
    
    const matchesEstado = !estadoFilter || r.estado_reserva === estadoFilter

    return matchesText && matchesEstado
  })

  const columns = [
    { key: 'id_reservacion', label: 'ID' },
    { 
      key: 'vuelo', 
      label: 'Vuelo',
      render: (row) => (
        <div>
          <p className="font-medium">{row.origen} - {row.destino}</p>
          <p className="text-xs text-slate-500">{row.codigo_vuelo}</p>
        </div>
      )
    },
    { 
      key: 'pasajero', 
      label: 'Pasajero',
      render: (row) => (
        <div>
          <p className="font-medium">{row.nombre_pasajero} {row.apellido_pasajero}</p>
          <p className="text-xs text-slate-500">{row.pasaporte_pasajero}</p>
        </div>
      )
    },
    { 
      key: 'fecha_salida', 
      label: 'Fecha Vuelo',
      render: (row) => formatDate(row.fecha_salida)
    },
    { 
      key: 'fecha_reservacion', 
      label: 'Fecha Reserva',
      render: (row) => formatDate(row.fecha_reservacion)
    },
    { key: 'asiento_asignado', label: 'Asiento' },
    { 
      key: 'estado_reserva', 
      label: 'Estado',
      render: (row) => (
        <Badge variant={getEstadoReservaBadge(row.estado_reserva)}>
          {row.estado_reserva}
        </Badge>
      )
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (row) => (
        <div className="flex gap-2">
          {row.estado_reserva === 'Pendiente' && (
            <>
              <Button 
                size="sm" 
                variant="success"
                onClick={() => { setSelectedReserva(row); setShowConfirmModal(true); }}
              >
                Confirmar
              </Button>
              <Button 
                size="sm" 
                variant="danger"
                onClick={() => { setSelectedReserva(row); setShowCancelModal(true); }}
              >
                Cancelar
              </Button>
            </>
          )}
        </div>
      )
    }
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Reservaciones</h1>
            <p className="text-slate-500 mt-1">Gestion de reservaciones del sistema</p>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Buscar..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-48"
            />
            <Select
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'Pendiente', label: 'Pendiente' },
                { value: 'Confirmada', label: 'Confirmada' },
                { value: 'Cancelada', label: 'Cancelada' }
              ]}
              className="w-40"
            />
          </div>
        </div>

        <Card>
          <CardBody className="p-0">
            <Table 
              columns={columns} 
              data={filteredReservaciones} 
              loading={loading}
              emptyMessage="No hay reservaciones"
            />
          </CardBody>
        </Card>
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmar}
        title="Confirmar Reservacion"
        message={`¿Confirmar la reservacion #${selectedReserva?.id_reservacion}?`}
        confirmText="Confirmar"
        variant="success"
        loading={actionLoading}
      />

      {/* Cancel Modal */}
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelar}
        title="Cancelar Reservacion"
        message={`¿Cancelar la reservacion #${selectedReserva?.id_reservacion}?`}
        confirmText="Cancelar Reservacion"
        loading={actionLoading}
      />

      {ToastComponent}
    </AdminLayout>
  )
}
