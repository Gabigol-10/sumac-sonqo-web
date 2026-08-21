import axiosClient from './axiosClient';

/**
 * Servicios para el módulo de Reflexiones
 */

// Obtener reflexiones de un encuentro
export const getReflectionsByEncounter = async (encounterId) => {
  const response = await axiosClient.get(`/encounters/${encounterId}/reflections`);
  return response.data;
};

// Crear una reflexión
export const createReflection = async (encounterId, data) => {
  const response = await axiosClient.post(`/encounters/${encounterId}/reflections`, data);
  return response.data;
};
