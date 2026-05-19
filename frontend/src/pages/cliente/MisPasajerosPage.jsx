import { useState, useEffect } from 'react'
import { ClienteLayout } from '../../layouts/ClienteLayout'
import { pasajeroService } from '../../services/pasajeroService'
import { Card, CardBody } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { Table } from '../../components/Table'
import { Modal, ConfirmModal } from '../../components/Modal'
import { useToast } from '../../components/Toast'

export const MisPasajerosPage = () => {
  const [pasajeros, setPasajeros] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingPasajero, setEditingPasajero] = useState(null)
  const [selectedPasajero, setSelectedPasajero] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const { showToast, ToastComponent } = useToast()

  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    pasaporte: '',
    nacionalidad: ''
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    loadPasajeros()
  }, [])

  const loadPasajeros = async () => {
    setLoading(true)
    try {
      const data = await pasajeroService.listarMisPasajeros()
      setPasajeros(data)
    } catch (error) {
      showToast('Error al cargar los pasajeros', 'error')
    } finally {
      setLoading(false)
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es requerido'
    if (formData.nombre.length < 2) newErrors.nombre = 'Minimo 2 caracteres'
    if (!formData.apellido.trim()) newErrors.apellido = 'El apellido es requerido'
    if (formData.apellido.length < 2) newErrors.apellido = 'Minimo 2 caracteres'
    if (!formData.pasaporte.trim()) newErrors.pasaporte = 'El pasaporte es requerido'
    if (formData.pasaporte.length < 6) newErrors.pasaporte = 'Minimo 6 caracteres'
    if (!formData.nacionalidad.trim()) newErrors.nacionalidad = 'La nacionalidad es requerida'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setActionLoading(true)
    try {
      if (editingPasajero) {
        await pasajeroService.actualizar(editingPasajero.id_pasajero, formData)
        showToast('Pasajero actualizado', 'success')
      } else {
        await pasajeroService.crear(formData)
        showToast('Pasajero creado', 'success')
      }
      setShowModal(false)
      resetForm()
      loadPasajeros()
    } catch (error) {
      showToast('Error al guardar el pasajero', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleEdit = (pasajero) => {
    setEditingPasajero(pasajero)
    setFormData({
      nombre: pasajero.nombre,
      apellido: pasajero.apellido,
      pasaporte: pasajero.pasaporte,
      nacionalidad: pasajero.nacionalidad || ''
    })
    setShowModal(true)
  }

  const handleDelete = async () => {
    setActionLoading(true)
    try {
      await pasajeroService.eliminar(selectedPasajero.id_pasajero)
      showToast('Pasajero eliminado', 'success')
      setShowDeleteModal(false)
      loadPasajeros()
    } catch (error) {
      showToast('Error al eliminar. El pasajero tiene reservas activas.', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({ nombre: '', apellido: '', pasaporte: '', nacionalidad: '' })
    setEditingPasajero(null)
    setErrors({})
  }

  const openCreateModal = () => {
    resetForm()
    setShowModal(true)
  }

  const columns = [
    { key: 'id_pasajero', label: 'ID' },
    { key: 'nombre', label: 'Nombre' },
    { key: 'apellido', label: 'Apellido' },
    { key: 'pasaporte', label: 'Pasaporte' },
    { key: 'nacionalidad', label: 'Nacionalidad' },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => handleEdit(row)}>
            Editar
          </Button>
          <Button 
            size="sm" 
            variant="danger"
            onClick={() => { setSelectedPasajero(row); setShowDeleteModal(true); }}
          >
            Eliminar
          </Button>
        </div>
      )
    }
  ]

  return (
    <ClienteLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Mis Pasajeros</h1>
            <p className="text-slate-500 mt-1">Administra tus pasajeros para reservaciones</p>
          </div>
          <Button onClick={openCreateModal}>
            Agregar Pasajero
          </Button>
        </div>

        <Card>
          <CardBody className="p-0">
            <Table 
              columns={columns} 
              data={pasajeros} 
              loading={loading}
              emptyMessage="No tienes pasajeros registrados"
            />
          </CardBody>
        </Card>
      </div>

      {/* Create/Edit Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => { setShowModal(false); resetForm(); }} 
        title={editingPasajero ? 'Editar Pasajero' : 'Nuevo Pasajero'} 
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nombre"
            placeholder="Nombre del pasajero"
            value={formData.nombre}
            onChange={(e) => setFormData(prev => ({ ...prev, nombre: e.target.value }))}
            error={errors.nombre}
          />
          <Input
            label="Apellido"
            placeholder="Apellido del pasajero"
            value={formData.apellido}
            onChange={(e) => setFormData(prev => ({ ...prev, apellido: e.target.value }))}
            error={errors.apellido}
          />
          <Input
            label="Pasaporte"
            placeholder="Numero de pasaporte"
            value={formData.pasaporte}
            onChange={(e) => setFormData(prev => ({ ...prev, pasaporte: e.target.value.toUpperCase() }))}
            error={errors.pasaporte}
          />
          <Input
            label="Nacionalidad"
            placeholder="Pais de origen"
            value={formData.nacionalidad}
            onChange={(e) => setFormData(prev => ({ ...prev, nacionalidad: e.target.value }))}
            error={errors.nacionalidad}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancelar
            </Button>
            <Button type="submit" loading={actionLoading}>
              {editingPasajero ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Eliminar Pasajero"
        message={`¿Estas seguro de eliminar a ${selectedPasajero?.nombre} ${selectedPasajero?.apellido}?`}
        confirmText="Eliminar"
        loading={actionLoading}
      />

      {ToastComponent}
    </ClienteLayout>
  )
}
