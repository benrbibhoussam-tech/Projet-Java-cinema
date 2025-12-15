/**
 * Script pour la page de recherche (search.html)
 * Recherche en temps réel avec debounce
 */

import { searchMovies, isValidPoster } from './api.js';

// Variables d'état
let currentSearchTerm = '';
let currentPage = 1;
let totalResults = 0;
let isLoading = false;
let debounceTimer = null;

// Configuration
const DEBOUNCE_DELAY = 400; // ms
const MIN_SEARCH_LENGTH = 3;
const RESULTS_PER_PAGE = 10;

// Éléments DOM
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const searchStatus = document.getElementById('searchStatus');
const searchHint = document.getElementById('searchHint');
const loadMoreBtn = document.getElementById('loadMoreBtn');

/**
 * Crée une carte de film HTML (version simplifiée pour la recherche)
 * @param {Object} movie - Les données du film
 * @returns {string} - Le HTML de la carte
 */
function createMovieCard(movie) {
  const posterHTML = isValidPoster(movie.Poster)
    ? `<img src="${movie.Poster}" alt="Affiche de ${movie.Title}" loading="lazy">`
    : `<div class="no-poster">🎬</div>`;
  
  return `
    <article class="movie-card">
      <div class="movie-card-poster">
        ${posterHTML}
        <div class="movie-card-overlay"></div>
      </div>
      <div class="movie-card-content">
        <h3 class="movie-card-title">${movie.Title}</h3>
        <span class="movie-card-year">${movie.Year || 'N/A'}</span>
        <div class="movie-card-actions">
          <a href="movie.html?id=${movie.imdbID}" class="btn btn-primary">
            En savoir plus
          </a>
        </div>
      </div>
    </article>
  `;
}

/**
 * Affiche le spinner de chargement
 */
function showLoading() {
  if (currentPage === 1) {
    searchResults.innerHTML = `
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Recherche en cours...</p>
      </div>
    `;
  }
  loadMoreBtn.style.display = 'none';
}

/**
 * Met à jour le statut de la recherche
 * @param {string} message - Le message à afficher
 */
function updateStatus(message) {
  searchStatus.textContent = message;
}

/**
 * Effectue la recherche
 * @param {boolean} append - Si true, ajoute les résultats aux existants
 */
async function performSearch(append = false) {
  if (isLoading) return;
  
  const searchTerm = searchInput.value.trim();
  
  // Vérifier la longueur minimale
  if (searchTerm.length < MIN_SEARCH_LENGTH) {
    if (!append) {
      searchResults.innerHTML = '';
      updateStatus('');
      searchHint.style.display = 'block';
      loadMoreBtn.style.display = 'none';
    }
    return;
  }
  
  // Nouvelle recherche si le terme a changé
  if (searchTerm !== currentSearchTerm) {
    currentSearchTerm = searchTerm;
    currentPage = 1;
    append = false;
  }
  
  isLoading = true;
  searchHint.style.display = 'none';
  
  if (!append) {
    showLoading();
  } else {
    loadMoreBtn.disabled = true;
    loadMoreBtn.innerHTML = '<span>Chargement...</span>';
  }
  
  try {
    const result = await searchMovies(currentSearchTerm, currentPage);
    
    isLoading = false;
    
    if (!result.success) {
      if (!append) {
        searchResults.innerHTML = `
          <div class="error-message">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35"/>
            </svg>
            <h2>Aucun résultat</h2>
            <p>Aucun film trouvé pour "${currentSearchTerm}"</p>
          </div>
        `;
        updateStatus('');
      }
      loadMoreBtn.style.display = 'none';
      return;
    }
    
    totalResults = result.totalResults;
    
    // Générer les cartes HTML
    const cardsHTML = result.movies.map(movie => createMovieCard(movie)).join('');
    
    if (append) {
      // Ajouter aux résultats existants
      searchResults.insertAdjacentHTML('beforeend', cardsHTML);
    } else {
      // Remplacer les résultats
      searchResults.innerHTML = cardsHTML;
    }
    
    // Mettre à jour le statut
    const displayedCount = searchResults.querySelectorAll('.movie-card').length;
    updateStatus(`${displayedCount} sur ${totalResults} résultats pour "${currentSearchTerm}"`);
    
    // Afficher/masquer le bouton "Charger plus"
    if (displayedCount < totalResults) {
      loadMoreBtn.style.display = 'flex';
      loadMoreBtn.disabled = false;
      loadMoreBtn.innerHTML = `
        <span>Charger plus de résultats</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M5 12l7 7 7-7"/>
        </svg>
      `;
    } else {
      loadMoreBtn.style.display = 'none';
    }
    
  } catch (error) {
    isLoading = false;
    console.error('Erreur de recherche:', error);
    
    if (!append) {
      searchResults.innerHTML = `
        <div class="error-message">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4M12 16h.01"/>
          </svg>
          <h2>Erreur</h2>
          <p>Une erreur est survenue. Veuillez réessayer.</p>
        </div>
      `;
    }
    loadMoreBtn.style.display = 'none';
  }
}

/**
 * Fonction debounce pour la recherche
 */
function debounceSearch() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    performSearch(false);
  }, DEBOUNCE_DELAY);
}

/**
 * Charge plus de résultats
 */
function loadMore() {
  currentPage++;
  performSearch(true);
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
  // Événement de saisie avec debounce
  searchInput.addEventListener('input', debounceSearch);
  
  // Empêcher la soumission du formulaire (pas de rechargement de page)
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(debounceTimer);
      performSearch(false);
    }
  });
  
  // Charger plus de résultats
  loadMoreBtn.addEventListener('click', loadMore);
  
  // Focus sur le champ de recherche au chargement
  searchInput.focus();
  
  // Vérifier si on a un paramètre de recherche dans l'URL
  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get('q');
  if (searchQuery) {
    searchInput.value = searchQuery;
    performSearch(false);
  }
});