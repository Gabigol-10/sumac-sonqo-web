import axiosClient from './axiosClient';

/**
 * Servicios para el módulo de Actividades
 */

// Obtener mis actividades asignadas
export const getMyActivities = async () => {
  const response = await axiosClient.get('/users/me/activities');
  return response.data;
};

// Actualizar el estado de una actividad propia
export const updateActivityStatus = async (activityId, status) => {
  const response = await axiosClient.put(`/activities/${activityId}/status`, { status });
  return response.data;
};
