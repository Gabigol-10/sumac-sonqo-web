import { useState, useEffect } from 'react';
import { MessageSquare, Pin, Trash2, Plus } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getPosts, createPost } from '../../api/posts';
import { togglePinPost, deletePost } from '../../api/admin';

export default function AdminCommunityPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, PINNED, NORMAL
  const [showCreatePinned, setShowCreatePinned] = useState(false);
  const [newPinnedContent, setNewPinnedContent] = useState('');

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await getPosts();
      setPosts(data);
    } catch (error) {
      console.error('Error cargando posts:', error);
      alert('Error al cargar posts');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePin = async (postId, currentPinned) => {
    const newStatus = !currentPinned;
    const action = newStatus ? 'destacar' : 'quitar destaque';

    try {
      await togglePinPost(postId, newStatus);
      alert(`Post ${action === 'destacar' ? 'destacado' : 'sin destaque'} exitosamente`);
      loadPosts();
    } catch (error) {
      console.error('Error actualizando post:', error);
      alert('Error al actualizar el post');
    }
  };

  const handleDelete = async (postId) => {
    if (!confirm('¿Eliminar este post? Esta acción no se puede deshacer.')) return;

    try {
      await deletePost(postId);
      alert('Post eliminado exitosamente');
      loadPosts();
    } catch (error) {
      console.error('Error eliminando post:', error);
      alert('Error al eliminar el post');
    }
  };

  const handleCreatePinned = async () => {
    if (!newPinnedContent.trim()) {
      alert('El contenido del aviso no puede estar vacío');
      return;
    }

    try {
      // Paso 1: Crear el post
      const newPost = await createPost({ content: newPinnedContent });
      // Paso 2: Destacarlo inmediatamente
      await togglePinPost(newPost.id, true);
      
      alert('Aviso destacado creado exitosamente');
      setNewPinnedContent('');
      setShowCreatePinned(false);
      loadPosts();
    } catch (error) {
      console.error('Error creando aviso:', error);
      alert('Error al crear el aviso destacado');
    }
  };

  const filteredPosts = posts.filter(post => {
    if (filter === 'ALL') return true;
    if (filter === 'PINNED') return post.is_pinned;
    if (filter === 'NORMAL') return !post.is_pinned;
    return true;
  });

  const stats = {
    total: posts.length,
    pinned: posts.filter(p => p.is_pinned).length,
    normal: posts.filter(p => !p.is_pinned).length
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
        <div>
          <h1 className="page-title">💬 Moderación de Comunidad</h1>
          <p className="page-subtitle">Gestiona posts y avisos destacados</p>
        </div>
        <button onClick={() => setShowCreatePinned(true)} className="btn btn-primary">
          <Plus size={20} />
          Crear Aviso Destacado
        </button>
      </div>

      {/* Estadísticas */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Posts</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pinned}</div>
          <div className="stat-label">Avisos Destacados</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.normal}</div>
          <div className="stat-label">Posts Normales</div>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
        <button
          onClick={() => setFilter('ALL')}
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Todos
        </button>
        <button
          onClick={() => setFilter('PINNED')}
          className={`btn ${filter === 'PINNED' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Avisos Destacados
        </button>
        <button
          onClick={() => setFilter('NORMAL')}
          className={`btn ${filter === 'NORMAL' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Posts Normales
        </button>
      </div>

      {/* Modal crear aviso */}
      {showCreatePinned && (
        <div className="modal-overlay" onClick={() => setShowCreatePinned(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Crear Aviso Destacado</h2>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Contenido del aviso:</label>
                <textarea
                  value={newPinnedContent}
                  onChange={(e) => setNewPinnedContent(e.target.value)}
                  rows={4}
                  className="form-input"
                  placeholder="Escribe el contenido del aviso..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowCreatePinned(false)} className="btn btn-secondary">
                Cancelar
              </button>
              <button onClick={handleCreatePinned} className="btn btn-primary">
                <Pin size={16} />
                Crear Aviso
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filteredPosts.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
              <MessageSquare size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
              <p style={{ color: 'var(--color-text-muted)' }}>No hay posts en esta categoría</p>
            </div>
          </div>
        ) : (
          filteredPosts.map(post => (
            <div key={post.id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, margin: 0 }}>
                        {post.user.first_name} {post.user.last_name}
                      </p>
                      {post.is_pinned && (
                        <span style={{
                          padding: '4px var(--space-2)',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--color-warning-soft)',
                          color: 'var(--color-warning)',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 'var(--space-1)'
                        }}>
                          <Pin size={12} />
                          DESTACADO
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-light)', marginBottom: 'var(--space-3)' }}>
                      {new Date(post.created_at).toLocaleString('es-ES')}
                    </p>
                    <p style={{ fontSize: 'var(--text-base)', lineHeight: '1.6' }}>
                      {post.content}
                    </p>
                    {post.comments && post.comments.length > 0 && (
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                        💬 {post.comments.length} comentario{post.comments.length !== 1 ? 's' : ''}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleTogglePin(post.id, post.is_pinned)}
                      className="btn btn-secondary"
                      title={post.is_pinned ? 'Quitar destaque' : 'Destacar'}
                    >
                      <Pin size={16} />
                      {post.is_pinned ? 'Quitar' : 'Destacar'}
                    </button>
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="btn btn-error"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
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
