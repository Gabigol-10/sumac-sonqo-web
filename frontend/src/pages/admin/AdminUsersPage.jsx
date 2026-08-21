import { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, Shield, User as UserIcon, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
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
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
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

      {/* Lista de usuarios */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filteredUsers.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
              <AlertCircle size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
              <p style={{ color: 'var(--color-text-muted)' }}>No hay usuarios en esta categoría</p>
            </div>
          </div>
        ) : (
          filteredUsers.map(user => (
            <div key={user.id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, margin: 0 }}>
                        {user.first_name} {user.last_name}
                      </h3>
                      <RoleBadge role={user.role} />
                      {!user.is_active && (
                        <span style={{
                          padding: '4px var(--space-2)',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--color-error-light)',
                          color: 'var(--color-error)',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 600
                        }}>
                          INACTIVO
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', margin: 0 }}>
                      {user.email}
                    </p>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-light)', marginTop: 'var(--space-1)' }}>
                      Registrado: {new Date(user.created_at).toLocaleDateString('es-ES')}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handlePromoteUser(user.id, user.role)}
                      className="btn btn-secondary"
                      disabled={!user.is_active}
                    >
                      {user.role === 'ADMIN' ? (
                        <>
                          <UserIcon size={16} />
                          Degradar a Participante
                        </>
                      ) : (
                        <>
                          <Shield size={16} />
                          Promover a Admin
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleToggleStatus(user.id, user.is_active)}
                      className={`btn ${user.is_active ? 'btn-error' : 'btn-success'}`}
                    >
                      {user.is_active ? (
                        <>
                          <UserX size={16} />
                          Desactivar
                        </>
                      ) : (
                        <>
                          <UserCheck size={16} />
                          Activar
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
