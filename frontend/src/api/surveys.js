import axiosClient from './axiosClient';

/**
 * Servicios para el módulo de Encuestas
 */

// Obtener todas las encuestas (para admin)
export const getSurveys = async () => {
  const response = await axiosClient.get('/surveys');
  return response.data;
};

// Obtener encuestas activas (el backend ya filtra por is_active para PARTICIPANT)
export const getActiveSurveys = async () => {
  const response = await axiosClient.get('/surveys');
  return response.data;
};

// Votar en una encuesta
export const voteSurvey = async (surveyId, selectedOption) => {
  const response = await axiosClient.post(`/surveys/${surveyId}/vote`, { selected_option: selectedOption });
  return response.data;
};

// Ver resultados de una encuesta
export const getSurveyResults = async (surveyId) => {
  const response = await axiosClient.get(`/surveys/${surveyId}/results`);
  return response.data;
};
