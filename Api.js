const API_KEY = '82727025';
const BASE_URL = 'https://www.omdbapi.com/';

/**
@param {string} searchTerm
@param {number} page
@returns {Promise<Object>}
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
@param {string} imdbId
@returns {Promise<Object>}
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
@param {string} title
@returns {Promise<Object>}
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
 * @param {string} dateStr
 * @returns {string}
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
@param {string} posterUrl
@returns {boolean}
 */
export function isValidPoster(posterUrl) {
  return posterUrl && posterUrl !== 'N/A';
}