import { useState, useEffect } from 'react';
import { MessageSquare, Send, Trash2, Pin, User as UserIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getPosts, getPinnedPosts, createPost, deletePost, createComment, deleteComment } from '../../api/posts';

export default function CommunityPage() {
  const { user, isAdmin } = useAuth();
  const [posts, setPosts] = useState([]);
  const [pinnedPosts, setPinnedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [newComment, setNewComment] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const [allPosts, pinned] = await Promise.all([
        getPosts(),
        getPinnedPosts()
      ]);
      setPosts(allPosts.filter(p => !p.is_pinned));
      setPinnedPosts(pinned);
    } catch (error) {
      console.error('Error cargando posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    try {
      setSubmitting(true);
      await createPost({ content: newPostContent });
      setNewPostContent('');
      setMessage({ type: 'success', text: 'Publicación creada exitosamente' });
      await loadPosts();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error creando la publicación' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!confirm('¿Estás seguro de eliminar esta publicación?')) return;

    try {
      await deletePost(postId);
      setMessage({ type: 'success', text: 'Publicación eliminada' });
      await loadPosts();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error eliminando la publicación' });
    } finally {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleCreateComment = async (postId) => {
    const content = newComment[postId];
    if (!content?.trim()) return;

    try {
      await createComment(postId, content);
      setNewComment({ ...newComment, [postId]: '' });
      await loadPosts();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error creando el comentario' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('¿Estás seguro de eliminar este comentario?')) return;

    try {
      await deleteComment(commentId);
      setMessage({ type: 'success', text: 'Comentario eliminado' });
      await loadPosts();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error eliminando el comentario' });
    } finally {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const canDeletePost = (post) => {
    return isAdmin || post.user_id === user?.id;
  };

  const canDeleteComment = (comment, post) => {
    return isAdmin || comment.user_id === user?.id || post.user_id === user?.id;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  const renderPost = (post, isPinned = false) => (
    <div key={post.id} className="card">
      <div className="card-body">
        {isPinned && (
          <div style={{ 
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-1)',
            padding: '4px var(--space-2)',
            background: 'var(--color-accent-soft)',
            color: 'var(--color-accent)',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--text-xs)',
            fontWeight: 700,
            marginBottom: 'var(--space-2)'
          }}>
            <Pin size={12} />
            AVISO DESTACADO
          </div>
        )}
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            <UserIcon size={16} />
            <span style={{ fontWeight: 600 }}>{post.user?.first_name} {post.user?.last_name}</span>
            <span>•</span>
            <span>{new Date(post.created_at).toLocaleDateString('es-ES')}</span>
          </div>
          {canDeletePost(post) && (
            <button
              onClick={() => handleDeletePost(post.id)}
              className="btn btn-ghost"
              style={{ padding: 'var(--space-1)', color: 'var(--color-error)' }}
              title="Eliminar publicación"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>

        <p style={{ color: 'var(--color-text)', lineHeight: 1.7, marginBottom: 'var(--space-4)' }}>
          {post.content}
        </p>

        {/* Comentarios */}
        {post.comments && post.comments.length > 0 && (
          <div style={{ 
            borderTop: '1px solid var(--color-border-light)', 
            paddingTop: 'var(--space-4)',
            marginTop: 'var(--space-2)'
          }}>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)', fontWeight: 600 }}>
              {post.comments.length} {post.comments.length === 1 ? 'Comentario' : 'Comentarios'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {post.comments.map(comment => (
                <div key={comment.id} style={{ paddingLeft: 'var(--space-4)', borderLeft: '2px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-1)' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      <span style={{ fontWeight: 600 }}>{comment.user?.first_name} {comment.user?.last_name}</span>
                      <span style={{ margin: '0 var(--space-1)' }}>•</span>
                      <span>{new Date(comment.created_at).toLocaleDateString('es-ES')}</span>
                    </div>
                    {canDeleteComment(comment, post) && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="btn btn-ghost"
                        style={{ padding: '2px', color: 'var(--color-error)' }}
                        title="Eliminar comentario"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)', lineHeight: 1.6 }}>
                    {comment.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Formulario de comentario */}
        <div style={{ marginTop: 'var(--space-4)', display: 'flex', gap: 'var(--space-2)' }}>
          <input
            type="text"
            placeholder="Escribe un comentario..."
            className="form-input"
            value={newComment[post.id] || ''}
            onChange={(e) => setNewComment({ ...newComment, [post.id]: e.target.value })}
            onKeyPress={(e) => e.key === 'Enter' && handleCreateComment(post.id)}
            style={{ flex: 1 }}
          />
          <button
            onClick={() => handleCreateComment(post.id)}
            disabled={!newComment[post.id]?.trim()}
            className="btn btn-primary"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">💬 Comunidad</h1>
        <p className="page-subtitle">Comparte y conecta con la comunidad Sumac Sonqo</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: 'var(--space-4)' }}>
          {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Formulario nueva publicación */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card-body">
          <form onSubmit={handleCreatePost} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <textarea
              className="form-input"
              rows="3"
              placeholder="¿Qué quieres compartir con la comunidad?"
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              disabled={submitting}
              style={{ resize: 'vertical' }}
            />
            <button type="submit" disabled={submitting || !newPostContent.trim()} className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>
              {submitting ? (
                <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Publicando...</>
              ) : (
                <><Send size={16} /> Publicar</>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Avisos destacados */}
      {pinnedPosts.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)', color: 'var(--color-accent)' }}>
            📢 Avisos Importantes
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
            {pinnedPosts.map(post => renderPost(post, true))}
          </div>
        </>
      )}

      {/* Feed de publicaciones */}
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
        📝 Publicaciones
      </h2>
      {posts.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
            <MessageSquare size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>No hay publicaciones aún. ¡Sé el primero en compartir algo!</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {posts.map(post => renderPost(post, false))}
        </div>
      )}
    </>
  );
}
