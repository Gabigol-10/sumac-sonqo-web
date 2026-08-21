import axiosClient from './axiosClient';

/**
 * Servicios para el módulo de Encuestas
 */

// Obtener encuestas activas
export const getActiveSurveys = async () => {
  const response = await axiosClient.get('/surveys/active');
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
