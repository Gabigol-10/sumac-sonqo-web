import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import RoleBadge from '../../components/common/RoleBadge';
import { Save, AlertCircle, CheckCircle } from 'lucide-react';

function getInitials(user) {
  return `${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.toUpperCase();
}

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    first_name: user?.first_name ?? '',
    last_name:  user?.last_name  ?? '',
  });
  const [status, setStatus]   = useState(null); // 'success' | 'error'
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.first_name.trim() || !form.last_name.trim()) {
      setStatus('error');
      setMessage('Nombre y apellido son requeridos.');
      return;
    }
    setLoading(true);
    try {
      await updateProfile(form);
      setStatus('success');
      setMessage('Perfil actualizado exitosamente.');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.detail ?? 'Error al actualizar el perfil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Encabezado del perfil */}
      <div className="profile-header">
        <div className="profile-avatar-large">
          {getInitials(user)}
        </div>
        <div>
          <h1 className="profile-name">{user?.first_name} {user?.last_name}</h1>
          <p className="profile-email">{user?.email}</p>
          <div style={{ marginTop: 'var(--space-2)' }}>
            <RoleBadge role={user?.role} />
          </div>
        </div>
      </div>

      {/* Mensaje de estado */}
      {status === 'success' && (
        <div className="alert alert-success" style={{ marginBottom: 'var(--space-6)' }}>
          <CheckCircle size={18} />
          <span>{message}</span>
        </div>
      )}
      {status === 'error' && (
        <div className="alert alert-error" style={{ marginBottom: 'var(--space-6)' }}>
          <AlertCircle size={18} />
          <span>{message}</span>
        </div>
      )}

      {/* Formulario de edición */}
      <div className="card">
        <div className="card-header">
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
            Editar mi perfil
          </h2>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <div className="auth-form-row two-cols">
              <div className="form-group">
                <label className="form-label" htmlFor="first_name">Nombre</label>
                <input
                  id="first_name" name="first_name" type="text"
                  className="form-input" placeholder="Tu nombre"
                  value={form.first_name} onChange={handleChange} disabled={loading}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="last_name">Apellido</label>
                <input
                  id="last_name" name="last_name" type="text"
                  className="form-input" placeholder="Tu apellido"
                  value={form.last_name} onChange={handleChange} disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email" className="form-input" value={user?.email ?? ''}
                disabled style={{ opacity: 0.65, cursor: 'not-allowed' }}
              />
              <span className="form-help">El correo no puede modificarse desde aquí.</span>
            </div>

            <div className="form-group">
              <label className="form-label">Rol</label>
              <div style={{ padding: 'var(--space-3)', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-border)' }}>
                <RoleBadge role={user?.role} />
              </div>
              <span className="form-help">El rol solo puede ser modificado por un administrador.</span>
            </div>

            <div>
              <button
                type="submit"
                id="profile-save"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Guardando...</>
                ) : (
                  <><Save size={16} /> Guardar cambios</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
