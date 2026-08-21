import axiosClient from './axiosClient';

// ============================================
// ESTADÍSTICAS
// ============================================

export const getAdminStats = async () => {
  const response = await axiosClient.get('/admin/stats');
  return response.data;
};

// ============================================
// GESTIÓN DE USUARIOS
// ============================================

export const getAllUsers = async () => {
  const response = await axiosClient.get('/admin/users');
  return response.data;
};

export const updateUserRole = async (userId, role) => {
  const response = await axiosClient.put(`/admin/users/${userId}/role`, { role });
  return response.data;
};

export const updateUserStatus = async (userId, isActive) => {
  const response = await axiosClient.put(`/admin/users/${userId}/status`, { is_active: isActive });
  return response.data;
};

// ============================================
// ENCUENTROS (usa endpoints existentes)
// ============================================

export const createEncounter = async (encounterData) => {
  const response = await axiosClient.post('/encounters', encounterData);
  return response.data;
};

export const updateEncounter = async (encounterId, encounterData) => {
  const response = await axiosClient.put(`/encounters/${encounterId}`, encounterData);
  return response.data;
};

export const deleteEncounter = async (encounterId) => {
  const response = await axiosClient.delete(`/encounters/${encounterId}`);
  return response.data;
};

// ============================================
// ACTIVIDADES
// ============================================

export const createActivity = async (activityData) => {
  const response = await axiosClient.post('/activities', activityData);
  return response.data;
};

export const updateActivity = async (activityId, activityData) => {
  const response = await axiosClient.put(`/activities/${activityId}`, activityData);
  return response.data;
};

export const deleteActivity = async (activityId) => {
  const response = await axiosClient.delete(`/activities/${activityId}`);
  return response.data;
};

export const assignActivity = async (activityId, userIds) => {
  const response = await axiosClient.post(`/activities/${activityId}/assign`, { user_ids: userIds });
  return response.data;
};

export const getActivityAssignments = async (activityId) => {
  const response = await axiosClient.get(`/activities/${activityId}/assignments`);
  return response.data;
};

// ============================================
// ASISTENCIA
// ============================================

export const getEncounterAttendance = async (encounterId) => {
  const response = await axiosClient.get(`/encounters/${encounterId}/attendance`);
  return response.data;
};

export const updateAttendance = async (encounterId, userId, status) => {
  const response = await axiosClient.put(`/encounters/${encounterId}/attendance`, {
    user_id: userId,
    status: status
  });
  return response.data;
};

// ============================================
// REFLEXIONES
// ============================================

export const getAllReflections = async () => {
  const response = await axiosClient.get('/admin/reflections');
  return response.data;
};

export const approveReflection = async (reflectionId, isApproved) => {
  const response = await axiosClient.put(`/admin/reflections/${reflectionId}/approve`, {
    is_approved: isApproved
  });
  return response.data;
};

// ============================================
// ENCUESTAS
// ============================================

export const createSurvey = async (surveyData) => {
  const response = await axiosClient.post('/surveys', surveyData);
  return response.data;
};

export const updateSurvey = async (surveyId, surveyData) => {
  const response = await axiosClient.put(`/surveys/${surveyId}`, surveyData);
  return response.data;
};

export const deleteSurvey = async (surveyId) => {
  const response = await axiosClient.delete(`/surveys/${surveyId}`);
  return response.data;
};

export const updateSurveyStatus = async (surveyId, isActive) => {
  const response = await axiosClient.put(`/surveys/admin/${surveyId}/status`, {
    is_active: isActive
  });
  return response.data;
};

// ============================================
// COMUNIDAD (POSTS)
// ============================================

export const togglePinPost = async (postId, isPinned) => {
  const response = await axiosClient.put(`/posts/${postId}/pin`, { is_pinned: isPinned });
  return response.data;
};

export const deletePost = async (postId) => {
  const response = await axiosClient.delete(`/posts/${postId}`);
  return response.data;
};

export const deleteComment = async (postId, commentId) => {
  const response = await axiosClient.delete(`/posts/${postId}/comments/${commentId}`);
  return response.data;
};
