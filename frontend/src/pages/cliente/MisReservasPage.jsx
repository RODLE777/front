import { useState, useEffect } from 'react'
import { ClienteLayout } from '../../layouts/ClienteLayout'
import { reservacionService } from '../../services/reservacionService'
import { vueloService } from '../../services/vueloService'
import { pasajeroService } from '../../services/pasajeroService'
import { pagoService } from '../../services/pagoService'
import { Card, CardBody, CardHeader } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Input'
import { Badge, getEstadoReservaBadge } from '../../components/Badge'
import { Table } from '../../components/Table'
import { Modal, ConfirmModal } from '../../components/Modal'
import { useToast } from '../../components/Toast'
import { useLocation } from 'react-router-dom'

export const MisReservasPage = () => {
  const location = useLocation()
  const [reservas, setReservas] = useState([])
  const [vuelos, setVuelos] = useState([])
  const [pasajeros, setPasajeros] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showPayModal, setShowPayModal] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [selectedReserva, setSelectedReserva] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const { showToast, ToastComponent } = useToast()

  const [formData, setFormData] = useState({
    idVuelo: '',
    idPasajero: '',
    asientoAsignado: '',
    estadoReserva: 'PENDIENTE'
  })

  const [paymentData, setPaymentData] = useState({
    monto: '',
    numeroTarjeta: '',
    cvv: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (location.state?.vueloId) {
      setFormData(prev => ({ ...prev, idVuelo: location.state.vueloId.toString() }))
      setShowCreateModal(true)
    }
  }, [location.state])

  const loadData = async () => {
    setLoading(true)
    try {
      const [reservasData, vuelosData, pasajerosData] = await Promise.all([
        reservacionService.listarTodas(),
        vueloService.listarTodos(),
        pasajeroService.listarMisPasajeros()
      ])
      setReservas(reservasData)
      setVuelos(vuelosData)
      setPasajeros(pasajerosData)
    } catch (error) {
      showToast('Error al cargar los datos', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateReserva = async (e) => {
    e.preventDefault()
    if (!formData.idVuelo || !formData.idPasajero) {
      showToast('Selecciona un vuelo y un pasajero', 'warning')
      return
    }
    setActionLoading(true)
    try {
      await reservacionService.crear({
        idVuelo: parseInt(formData.idVuelo),
        idPasajero: parseInt(formData.idPasajero),
        asientoAsignado: formData.asientoAsignado || null,
        estadoReserva: formData.estadoReserva
      })
      showToast('Reservacion creada exitosamente', 'success')
      setShowCreateModal(false)
      setFormData({ idVuelo: '', idPasajero: '', asientoAsignado: '', estadoReserva: 'PENDIENTE' })
      loadData()
    } catch (error) {
      showToast('Error al crear la reservacion', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handlePayment = async (e) => {
    e.preventDefault()
    if (!paymentData.monto || !paymentData.numeroTarjeta || !paymentData.cvv) {
      showToast('Completa todos los campos de pago', 'warning')
      return
    }
    setActionLoading(true)
    try {
      await pagoService.procesar({
        idReservacion: selectedReserva.id_reservacion,
        monto: parseFloat(paymentData.monto),
        numeroTarjeta: paymentData.numeroTarjeta,
        cvv: paymentData.cvv
      })
      showToast('Pago procesado exitosamente', 'success')
      setShowPayModal(false)
      setPaymentData({ monto: '', numeroTarjeta: '', cvv: '' })
      loadData()
    } catch (error) {
      showToast('Error al procesar el pago', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancelReserva = async () => {
    setActionLoading(true)
    try {
      await reservacionService.cancelar(selectedReserva.id_reservacion)
      showToast('Reservacion cancelada', 'success')
      setShowCancelModal(false)
      loadData()
    } catch (error) {
      showToast('Error al cancelar la reservacion', 'error')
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
      render: (row) => `${row.nombre_pasajero} ${row.apellido_pasajero}`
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
                onClick={() => { setSelectedReserva(row); setShowPayModal(true); }}
              >
                Pagar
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
    <ClienteLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Mis Reservaciones</h1>
            <p className="text-slate-500 mt-1">Gestiona tus reservas de vuelos</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            Nueva Reservacion
          </Button>
        </div>

        <Card>
          <CardBody className="p-0">
            <Table 
              columns={columns} 
              data={reservas} 
              loading={loading}
              emptyMessage="No tienes reservaciones"
            />
          </CardBody>
        </Card>
      </div>

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Nueva Reservacion" size="md">
        <form onSubmit={handleCreateReserva} className="space-y-4">
          <Select
            label="Vuelo"
            value={formData.idVuelo}
            onChange={(e) => setFormData(prev => ({ ...prev, idVuelo: e.target.value }))}
            options={[
              { value: '', label: 'Selecciona un vuelo' },
              ...vuelos.map(v => ({
                value: v.id_vuelo.toString(),
                label: `${v.ciudad_origen || v.origen} - ${v.ciudad_destino || v.destino} (${formatDate(v.fecha_salida)})`
              }))
            ]}
          />
          <Select
            label="Pasajero"
            value={formData.idPasajero}
            onChange={(e) => setFormData(prev => ({ ...prev, idPasajero: e.target.value }))}
            options={[
              { value: '', label: 'Selecciona un pasajero' },
              ...pasajeros.map(p => ({
                value: p.id_pasajero.toString(),
                label: `${p.nombre} ${p.apellido} - ${p.pasaporte}`
              }))
            ]}
          />
          <Input
            label="Asiento (opcional)"
            placeholder="Ej: 12A"
            value={formData.asientoAsignado}
            onChange={(e) => setFormData(prev => ({ ...prev, asientoAsignado: e.target.value.toUpperCase() }))}
          />
          {pasajeros.length === 0 && (
            <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
              No tienes pasajeros registrados. Ve a Mis Pasajeros para agregar uno.
            </p>
          )}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setShowCreateModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={actionLoading} disabled={pasajeros.length === 0}>
              Crear Reservacion
            </Button>
          </div>
        </form>
      </Modal>

      {/* Payment Modal */}
      <Modal isOpen={showPayModal} onClose={() => setShowPayModal(false)} title="Procesar Pago" size="md">
        <form onSubmit={handlePayment} className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-lg mb-4">
            <p className="text-sm text-slate-600">Reservacion #{selectedReserva?.id_reservacion}</p>
            <p className="font-semibold">{selectedReserva?.origen} - {selectedReserva?.destino}</p>
          </div>
          <Input
            label="Monto a pagar"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={paymentData.monto}
            onChange={(e) => setPaymentData(prev => ({ ...prev, monto: e.target.value }))}
          />
          <Input
            label="Numero de tarjeta"
            placeholder="1234567890123456"
            maxLength={16}
            value={paymentData.numeroTarjeta}
            onChange={(e) => setPaymentData(prev => ({ ...prev, numeroTarjeta: e.target.value.replace(/\D/g, '') }))}
          />
          <Input
            label="CVV"
            type="password"
            placeholder="123"
            maxLength={3}
            value={paymentData.cvv}
            onChange={(e) => setPaymentData(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g, '') }))}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setShowPayModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="success" loading={actionLoading}>
              Procesar Pago
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelReserva}
        title="Cancelar Reservacion"
        message={`¿Estas seguro de cancelar la reservacion #${selectedReserva?.id_reservacion}?`}
        confirmText="Cancelar Reservacion"
        loading={actionLoading}
      />

      {ToastComponent}
    </ClienteLayout>
  )
}
