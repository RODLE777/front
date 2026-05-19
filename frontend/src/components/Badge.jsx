export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variantClasses = {
    default: 'bg-slate-100 text-slate-800',
    primary: 'bg-primary-100 text-primary-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800'
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  )
}

export const getEstadoReservaBadge = (estado) => {
  const estados = {
    'Pendiente': 'warning',
    'Confirmada': 'success',
    'Cancelada': 'danger'
  }
  return estados[estado] || 'default'
}

export const getEstadoVueloBadge = (estado) => {
  const estados = {
    'PROGRAMADO': 'info',
    'Programado': 'info',
    'RETRASADO': 'warning',
    'Retrasado': 'warning',
    'CANCELADO': 'danger',
    'Cancelado': 'danger'
  }
  return estados[estado] || 'default'
}
