import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function ActivityForm({ activity, encounters, users, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    status: 'PENDING',
    encounter_id: '',
    assigned_user_ids: []
  });

  useEffect(() => {
    if (activity) {
      setFormData({
        title: activity.title || '',
        description: activity.description || '',
        due_date: activity.due_date || '',
        status: activity.status || 'PENDING',
        encounter_id: activity.encounter_id || '',
        assigned_user_ids: activity.assignees?.map(u => u.id) || []
      });
    }
  }, [activity]);

  const handleChange = (e) => {
    const { name, value, type, selectedOptions } = e.target;
    
    if (type === 'select-multiple') {
      const values = Array.from(selectedOptions).map(opt => parseInt(opt.value));
      setFormData(prev => ({
        ...prev,
        [name]: values
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {activity ? 'Editar Actividad' : 'Crear Nueva Actividad'}
          </h2>
          <button onClick={onCancel} className="modal-close">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="encounter_id">Encuentro *</label>
              <select
                id="encounter_id"
                name="encounter_id"
                value={formData.encounter_id}
                onChange={handleChange}
                required
                className="form-input"
              >
                <option value="">-- Selecciona un encuentro --</option>
                {encounters.map(enc => (
                  <option key={enc.id} value={enc.id}>
                    {enc.title} - {new Date(enc.date).toLocaleDateString('es-ES')}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="title">Título *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={100}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Descripción</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="form-input"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="form-group">
                <label htmlFor="due_date">Fecha límite *</label>
                <input
                  type="date"
                  id="due_date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">Estado</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="PENDING">Pendiente</option>
                  <option value="IN_PROGRESS">En Progreso</option>
                  <option value="COMPLETED">Completada</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="assigned_user_ids">Asignar a participantes</label>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
                Mantén presionado Ctrl (Cmd en Mac) para seleccionar múltiples
              </p>
              <select
                id="assigned_user_ids"
                name="assigned_user_ids"
                multiple
                value={formData.assigned_user_ids}
                onChange={handleChange}
                className="form-input"
                style={{ minHeight: '120px' }}
              >
                {users.filter(u => u.role === 'PARTICIPANT' && u.is_active).map(user => (
                  <option key={user.id} value={user.id}>
                    {user.first_name} {user.last_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {activity ? 'Guardar Cambios' : 'Crear Actividad'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
