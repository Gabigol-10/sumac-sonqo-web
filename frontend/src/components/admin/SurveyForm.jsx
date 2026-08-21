import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

export default function SurveyForm({ survey, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    question: '',
    options: ['', '']
  });

  useEffect(() => {
    if (survey) {
      setFormData({
        question: survey.question || '',
        options: survey.options || ['', '']
      });
    }
  }, [survey]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const handleAddOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, '']
    }));
  };

  const handleRemoveOption = (index) => {
    if (formData.options.length <= 2) {
      alert('Debe haber al menos 2 opciones');
      return;
    }
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!formData.question.trim()) {
      alert('La pregunta no puede estar vacía');
      return;
    }

    const validOptions = formData.options.filter(opt => opt.trim());
    if (validOptions.length < 2) {
      alert('Debe haber al menos 2 opciones válidas');
      return;
    }

    onSave({
      question: formData.question.trim(),
      options: validOptions
    });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {survey ? 'Editar Encuesta' : 'Crear Nueva Encuesta'}
          </h2>
          <button onClick={onCancel} className="modal-close">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="question">Pregunta *</label>
              <input
                type="text"
                id="question"
                name="question"
                value={formData.question}
                onChange={handleChange}
                required
                maxLength={255}
                className="form-input"
                placeholder="¿Cuál es tu pregunta?"
              />
            </div>

            <div className="form-group">
              <label>Opciones de respuesta *</label>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
                Mínimo 2 opciones
              </p>
              
              {formData.options.map((option, index) => (
                <div key={index} style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Opción ${index + 1}`}
                    className="form-input"
                    maxLength={100}
                  />
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      className="btn btn-error"
                      style={{ padding: 'var(--space-2)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddOption}
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: 'var(--space-2)' }}
              >
                <Plus size={16} />
                Agregar Opción
              </button>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {survey ? 'Guardar Cambios' : 'Crear Encuesta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
