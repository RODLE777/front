import { useState, useEffect } from 'react'
import { AdminLayout } from '../../layouts/AdminLayout'
import { pagoService } from '../../services/pagoService'
import { Card, CardBody } from '../../components/Card'
import { Input } from '../../components/Input'
import { Table } from '../../components/Table'
import { useToast } from '../../components/Toast'

export const AdminPagosPage = () => {
  const [pagos, setPagos] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const { showToast, ToastComponent } = useToast()

  useEffect(() => {
    loadPagos()
  }, [])

  const loadPagos = async () => {
    setLoading(true)
    try {
      const data = await pagoService.listarTodos()
      setPagos(data)
    } catch (error) {
      showToast('Error al cargar los pagos', 'error')
    } finally {
      setLoading(false)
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

  const formatMoney = (amount) => {
    if (amount === null || amount === undefined) return '-'
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const filteredPagos = pagos.filter(p => 
    p.idPago?.toString().includes(filter) ||
    p.idReservacion?.toString().includes(filter)
  )

  const totalPagos = pagos.reduce((sum, p) => sum + (p.monto || 0), 0)

  const columns = [
    { key: 'idPago', label: 'ID Pago' },
    { key: 'idReservacion', label: 'ID Reservacion' },
    { 
      key: 'monto', 
      label: 'Monto',
      render: (row) => (
        <span className="font-semibold text-green-600">
          {formatMoney(row.monto)}
        </span>
      )
    },
    { 
      key: 'fecha_pago', 
      label: 'Fecha de Pago',
      render: (row) => formatDate(row.fecha_pago)
    }
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Pagos</h1>
            <p className="text-slate-500 mt-1">Historial de pagos del sistema</p>
          </div>
          <Input
            placeholder="Buscar por ID..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full sm:w-64"
          />
        </div>

        {/* Summary Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardBody className="text-center">
              <p className="text-sm text-slate-500">Total Pagos</p>
              <p className="text-2xl font-bold text-slate-900">{pagos.length}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <p className="text-sm text-slate-500">Ingresos Totales</p>
              <p className="text-2xl font-bold text-green-600">{formatMoney(totalPagos)}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <p className="text-sm text-slate-500">Promedio por Pago</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatMoney(pagos.length > 0 ? totalPagos / pagos.length : 0)}
              </p>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardBody className="p-0">
            <Table 
              columns={columns} 
              data={filteredPagos} 
              loading={loading}
              emptyMessage="No hay pagos registrados"
            />
          </CardBody>
        </Card>
      </div>

      {ToastComponent}
    </AdminLayout>
  )
}
