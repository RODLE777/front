import { useState, useEffect } from 'react'
import { AdminLayout } from '../../layouts/AdminLayout'
import { adminService } from '../../services/adminService'
import { Card, CardBody } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Input'
import { Badge } from '../../components/Badge'
import { Table } from '../../components/Table'
import { Modal, ConfirmModal } from '../../components/Modal'
import { useToast } from '../../components/Toast'

export const UsuariosPage = () => {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingUsuario, setEditingUsuario] = useState(null)
  const [selectedUsuario, setSelectedUsuario] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [filter, setFilter] = useState('')
  const { showToast, ToastComponent } = useToast()

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    rol: 'CLIENTE',
    activo: true
  })

  useEffect(() => {
    loadUsuarios()
  }, [])

  const loadUsuarios = async () => {
    setLoading(true)
    try {
      const data = await adminService.listarUsuarios()
      setUsuarios(data)
    } catch (error) {
      showToast('Error al cargar los usuarios', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      await adminService.actualizarUsuario(editingUsuario.id_usuario, formData)
      showToast('Usuario actualizado', 'success')
      setShowModal(false)
      loadUsuarios()
    } catch (error) {
      showToast('Error al actualizar el usuario', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleToggleStatus = async (usuario) => {
    try {
      const nuevoEstado = usuario.estado !== 'ACTIVO'
      await adminService.cambiarEstadoUsuario(usuario.id_usuario, nuevoEstado)
      showToast(`Usuario ${nuevoEstado ? 'activado' : 'desactivado'}`, 'success')
      loadUsuarios()
    } catch (error) {
      showToast('Error al cambiar estado', 'error')
    }
  }

  const handleDelete = async () => {
    setActionLoading(true)
    try {
      await adminService.eliminarUsuario(selectedUsuario.id_usuario)
      showToast('Usuario eliminado', 'success')
      setShowDeleteModal(false)
      loadUsuarios()
    } catch (error) {
      showToast('Error al eliminar el usuario', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleEdit = (usuario) => {
    setEditingUsuario(usuario)
    setFormData({
      username: usuario.username,
      email: usuario.email,
      password: '',
      rol: usuario.rol,
      activo: usuario.estado === 'ACTIVO'
    })
    setShowModal(true)
  }

  const filteredUsuarios = usuarios.filter(u => 
    u.username?.toLowerCase().includes(filter.toLowerCase()) ||
    u.email?.toLowerCase().includes(filter.toLowerCase())
  )

  const columns = [
    { key: 'id_usuario', label: 'ID' },
    { key: 'username', label: 'Usuario' },
    { key: 'email', label: 'Email' },
    { 
      key: 'rol', 
      label: 'Rol',
      render: (row) => (
        <Badge variant={row.rol === 'ADMIN' ? 'primary' : 'default'}>
          {row.rol}
        </Badge>
      )
    },
    { 
      key: 'estado', 
      label: 'Estado',
      render: (row) => (
        <Badge variant={row.estado === 'ACTIVO' ? 'success' : 'danger'}>
          {row.estado}
        </Badge>
      )
    },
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
            variant={row.estado === 'ACTIVO' ? 'warning' : 'success'}
            onClick={() => handleToggleStatus(row)}
          >
            {row.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
          </Button>
          <Button 
            size="sm" 
            variant="danger"
            onClick={() => { setSelectedUsuario(row); setShowDeleteModal(true); }}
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
            <h1 className="text-2xl font-bold text-slate-900">Usuarios</h1>
            <p className="text-slate-500 mt-1">Gestion de usuarios del sistema</p>
          </div>
          <div className="w-full sm:w-64">
            <Input
              placeholder="Buscar usuario..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        <Card>
          <CardBody className="p-0">
            <Table 
              columns={columns} 
              data={filteredUsuarios} 
              loading={loading}
              emptyMessage="No hay usuarios"
            />
          </CardBody>
        </Card>
      </div>

      {/* Edit Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title="Editar Usuario" 
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Usuario"
            value={formData.username}
            onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
          />
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          />
          <Input
            label="Nueva Contrasena (dejar vacio para mantener)"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
          />
          <Select
            label="Rol"
            value={formData.rol}
            onChange={(e) => setFormData(prev => ({ ...prev, rol: e.target.value }))}
            options={[
              { value: 'CLIENTE', label: 'Cliente' },
              { value: 'ADMIN', label: 'Administrador' }
            ]}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={actionLoading}>
              Guardar
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Eliminar Usuario"
        message={`¿Estas seguro de eliminar al usuario ${selectedUsuario?.username}?`}
        confirmText="Eliminar"
        loading={actionLoading}
      />

      {ToastComponent}
    </AdminLayout>
  )
}
