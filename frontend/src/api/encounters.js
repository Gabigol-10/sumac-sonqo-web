import axiosClient from './axiosClient';

/**
 * Servicios para el módulo de Encuentros
 */

// Obtener todos los encuentros publicados
export const getEncounters = async () => {
  const response = await axiosClient.get('/encounters');
  return response.data;
};

// Obtener un encuentro por ID
export const getEncounterById = async (id) => {
  const response = await axiosClient.get(`/encounters/${id}`);
  return response.data;
};

// Confirmar/cancelar asistencia propia
export const updateMyAttendance = async (encounterId, status) => {
  const response = await axiosClient.put(`/encounters/${encounterId}/attendance/me`, { status });
  return response.data;
};
