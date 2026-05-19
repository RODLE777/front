import { useState, useEffect } from 'react'
import { AdminLayout } from '../../layouts/AdminLayout'
import { pasajeroService } from '../../services/pasajeroService'
import { Card, CardBody } from '../../components/Card'
import { Input } from '../../components/Input'
import { Table } from '../../components/Table'
import { useToast } from '../../components/Toast'

export const AdminPasajerosPage = () => {
  const [pasajeros, setPasajeros] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const { showToast, ToastComponent } = useToast()

  useEffect(() => {
    loadPasajeros()
  }, [])

  const loadPasajeros = async () => {
    setLoading(true)
    try {
      const data = await pasajeroService.listarTodos()
      setPasajeros(data)
    } catch (error) {
      showToast('Error al cargar los pasajeros', 'error')
    } finally {
      setLoading(false)
    }
  }

  const filteredPasajeros = pasajeros.filter(p => 
    p.nombre?.toLowerCase().includes(filter.toLowerCase()) ||
    p.apellido?.toLowerCase().includes(filter.toLowerCase()) ||
    p.pasaporte?.toLowerCase().includes(filter.toLowerCase())
  )

  const columns = [
    { key: 'id_pasajero', label: 'ID' },
    { key: 'nombre', label: 'Nombre' },
    { key: 'apellido', label: 'Apellido' },
    { key: 'pasaporte', label: 'Pasaporte' },
    { 
      key: 'usuario', 
      label: 'Usuario',
      render: (row) => row.usuario?.username || '-'
    }
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Pasajeros</h1>
            <p className="text-slate-500 mt-1">Todos los pasajeros del sistema</p>
          </div>
          <Input
            placeholder="Buscar pasajero..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full sm:w-64"
          />
        </div>

        {/* Summary */}
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-slate-500">Total de Pasajeros</p>
              <p className="text-2xl font-bold text-slate-900">{pasajeros.length}</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="p-0">
            <Table 
              columns={columns} 
              data={filteredPasajeros} 
              loading={loading}
              emptyMessage="No hay pasajeros registrados"
            />
          </CardBody>
        </Card>
      </div>

      {ToastComponent}
    </AdminLayout>
  )
}
