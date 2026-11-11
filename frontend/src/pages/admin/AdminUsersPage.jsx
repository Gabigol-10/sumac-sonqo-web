import { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, Shield, User as UserIcon } from 'lucide-react';
import { SkeletonList } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import RoleBadge from '../../components/common/RoleBadge';
import { getAllUsers, updateUserRole, updateUserStatus } from '../../api/admin';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, ADMIN, PARTICIPANT, INACTIVE

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
      alert('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handlePromoteUser = async (userId, currentRole) => {
    const newRole = currentRole === 'ADMIN' ? 'PARTICIPANT' : 'ADMIN';
    const action = newRole === 'ADMIN' ? 'promover a Administrador' : 'degradar a Participante';
    
    if (!confirm(`¿Estás seguro de ${action} a este usuario?`)) return;

    try {
      await updateUserRole(userId, newRole);
      alert(`Usuario ${action === 'promover a Administrador' ? 'promovido' : 'degradado'} exitosamente`);
      loadUsers();
    } catch (error) {
      console.error('Error actualizando rol:', error);
      const message = error.response?.data?.detail || 'Error al actualizar el rol del usuario';
      alert(message);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = !currentStatus;
    const action = newStatus ? 'activar' : 'desactivar';
    
    if (!confirm(`¿Estás seguro de ${action} a este usuario?`)) return;

    try {
      await updateUserStatus(userId, newStatus);
      alert(`Usuario ${action === 'activar' ? 'activado' : 'desactivado'} exitosamente`);
      loadUsers();
    } catch (error) {
      console.error('Error actualizando estado:', error);
      const message = error.response?.data?.detail || 'Error al actualizar el estado del usuario';
      alert(message);
    }
  };

  const filteredUsers = users.filter(user => {
    if (filter === 'ALL') return true;
    if (filter === 'ADMIN') return user.role === 'ADMIN';
    if (filter === 'PARTICIPANT') return user.role === 'PARTICIPANT';
    if (filter === 'INACTIVE') return !user.is_active;
    return true;
  });

  const stats = {
    total: users.length,
    admins: users.filter(u => u.role === 'ADMIN' && u.is_active).length,
    participants: users.filter(u => u.role === 'PARTICIPANT' && u.is_active).length,
    inactive: users.filter(u => !u.is_active).length
  };

  if (loading) {
    return <SkeletonList rows={5} />;
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">👥 Gestión de Usuarios</h1>
        <p className="page-subtitle">Administra roles y estados de los miembros</p>
      </div>

      {/* Estadísticas */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Usuarios</div>
          <Users size={20} style={{ color: 'var(--color-primary)', margin: '0 auto var(--space-2)' }} />
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.admins}</div>
          <div className="stat-label">Administradores</div>
          <Shield size={20} style={{ color: 'var(--color-secondary)', margin: '0 auto var(--space-2)' }} />
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.participants}</div>
          <div className="stat-label">Participantes</div>
          <UserIcon size={20} style={{ color: 'var(--color-primary)', margin: '0 auto var(--space-2)' }} />
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.inactive}</div>
          <div className="stat-label">Inactivos</div>
          <UserX size={20} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-2)' }} />
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
        <button
          onClick={() => setFilter('ALL')}
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Todos
        </button>
        <button
          onClick={() => setFilter('ADMIN')}
          className={`btn ${filter === 'ADMIN' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Administradores
        </button>
        <button
          onClick={() => setFilter('PARTICIPANT')}
          className={`btn ${filter === 'PARTICIPANT' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Participantes
        </button>
        <button
          onClick={() => setFilter('INACTIVE')}
          className={`btn ${filter === 'INACTIVE' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Inactivos
        </button>
      </div>

      {/* Tabla de registrados */}
      {filteredUsers.length === 0 ? (
        <EmptyState
          title="No hay usuarios en esta categoría"
          message="Prueba con otro filtro para ver el resto de los miembros registrados."
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Miembro</th>
                <th scope="col">Correo</th>
                <th scope="col">Rol</th>
                <th scope="col">Estado</th>
                <th scope="col">Registrado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id} className={!user.is_active ? 'is-inactive' : undefined}>
                  <td>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
                      {user.first_name} {user.last_name}
                    </span>
                  </td>
                  <td style={{ color: 'var(--color-text-muted)' }}>{user.email}</td>
                  <td><RoleBadge role={user.role} /></td>
                  <td>
                    {user.is_active ? (
                      <span style={{
                        padding: '4px var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-success-soft)',
                        color: 'var(--color-success)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        whiteSpace: 'nowrap'
                      }}>
                        Activo
                      </span>
                    ) : (
                      <span style={{
                        padding: '4px var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-error-light)',
                        color: 'var(--color-error)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        whiteSpace: 'nowrap'
                      }}>
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td style={{ color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(user.created_at).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handlePromoteUser(user.id, user.role)}
                        className="btn btn-secondary"
                        style={{ fontSize: 'var(--text-xs)', minHeight: 36 }}
                        disabled={!user.is_active}
                      >
                        {user.role === 'ADMIN' ? (
                          <><UserIcon size={14} /> Degradar</>
                        ) : (
                          <><Shield size={14} /> Hacer Admin</>
                        )}
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user.id, user.is_active)}
                        className={`btn ${user.is_active ? 'btn-error' : 'btn-success'}`}
                        style={{ fontSize: 'var(--text-xs)', minHeight: 36 }}
                      >
                        {user.is_active ? (
                          <><UserX size={14} /> Desactivar</>
                        ) : (
                          <><UserCheck size={14} /> Activar</>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
