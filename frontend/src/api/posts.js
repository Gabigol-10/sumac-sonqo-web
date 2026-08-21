import axiosClient from './axiosClient';

/**
 * Servicios para el módulo de Comunidad (Posts y Avisos)
 */

// Obtener todos los posts
export const getPosts = async () => {
  const response = await axiosClient.get('/posts');
  return response.data;
};

// Obtener solo posts destacados (avisos)
export const getPinnedPosts = async () => {
  const response = await axiosClient.get('/posts?pinned=true');
  return response.data;
};

// Crear un post
export const createPost = async (content) => {
  const response = await axiosClient.post('/posts', { content });
  return response.data;
};

// Eliminar un post
export const deletePost = async (postId) => {
  const response = await axiosClient.delete(`/posts/${postId}`);
  return response.data;
};

// Crear un comentario
export const createComment = async (postId, content) => {
  const response = await axiosClient.post(`/posts/${postId}/comments`, { content });
  return response.data;
};

// Eliminar un comentario
export const deleteComment = async (commentId) => {
  const response = await axiosClient.delete(`/posts/comments/${commentId}`);
  return response.data;
};
