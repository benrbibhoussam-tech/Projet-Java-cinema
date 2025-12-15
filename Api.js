/**
 * Module API pour OMDb
 * Gère tous les appels à l'API OMDb
 */

const API_KEY = '82727025';
const BASE_URL = 'https://www.omdbapi.com/';

/**
 * Recherche des films par titre
 * @param {string} searchTerm - Le terme de recherche
 * @param {number} page - Le numéro de page (défaut: 1)
 * @returns {Promise<Object>} - Les résultats de recherche
 */
export async function searchMovies(searchTerm, page = 1) {
  try {
    const url = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}&page=${page}&type=movie`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.Response === 'False') {
      return { success: false, error: data.Error, movies: [] };
    }
    
    return {
      success: true,
      movies: data.Search || [],
      totalResults: parseInt(data.totalResults) || 0
    };
  } catch (error) {
    console.error('Erreur lors de la recherche:', error);
    return { success: false, error: error.message, movies: [] };
  }
}

/**
 * Récupère les détails d'un film par son ID IMDb
 * @param {string} imdbId - L'identifiant IMDb du film
 * @returns {Promise<Object>} - Les détails du film
 */
export async function getMovieById(imdbId) {
  try {
    const url = `${BASE_URL}?apikey=${API_KEY}&i=${imdbId}&plot=full`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.Response === 'False') {
      return { success: false, error: data.Error };
    }
    
    return { success: true, movie: data };
  } catch (error) {
    console.error('Erreur lors de la récupération du film:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Récupère les détails d'un film par son titre
 * @param {string} title - Le titre du film
 * @returns {Promise<Object>} - Les détails du film
 */
export async function getMovieByTitle(title) {
  try {
    const url = `${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}&plot=full`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.Response === 'False') {
      return { success: false, error: data.Error };
    }
    
    return { success: true, movie: data };
  } catch (error) {
    console.error('Erreur lors de la récupération du film:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Formate une date du format anglais (DD Mon YYYY) au format français (jj/mm/aaaa)
 * @param {string} dateStr - La date en format anglais
 * @returns {string} - La date formatée en français
 */
export function formatDateFR(dateStr) {
  if (!dateStr || dateStr === 'N/A') return null;
  
  const months = {
    'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
    'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
    'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
  };
  
  const parts = dateStr.split(' ');
  if (parts.length !== 3) return dateStr;
  
  const day = parts[0].padStart(2, '0');
  const month = months[parts[1]] || parts[1];
  const year = parts[2];
  
  return `${day}/${month}/${year}`;
}

/**
 * Vérifie si l'URL du poster est valide
 * @param {string} posterUrl - L'URL du poster
 * @returns {boolean} - True si l'URL est valide
 */
export function isValidPoster(posterUrl) {
  return posterUrl && posterUrl !== 'N/A';
}