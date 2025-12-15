import { getMovieByTitle, isValidPoster } from './Api.js';

const TRENDING_MOVIES = [
  'Dune: Part Two',
  'Oppenheimer',
  'Barbie',
  'Spider-Man: Across the Spider-Verse',
  'Guardians of the Galaxy Vol. 3',
  'John Wick: Chapter 4',
  'Avatar: The Way of Water',
  'Top Gun: Maverick',
  'The Batman',
  'Interstellar',
  'Inception',
  'The Dark Knight'
];

let currentIndex = 0;
const MOVIES_PER_LOAD = 3;

const moviesGrid = document.getElementById('moviesGrid');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const loadingSpinner = document.getElementById('loadingSpinner');

function createMovieCard(movie) {
  const posterHTML = isValidPoster(movie.Poster)
    ? `<img src="${movie.Poster}" alt="Affiche de ${movie.Title}" loading="lazy">`
    : `<div class="no-poster">🎬</div>`;
  
  const plot = movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'Synopsis non disponible.';
  
  return `
    <article class="movie-card">
      <div class="movie-card-poster">
        ${posterHTML}
      </div>
      <div class="movie-card-content">
        <h3 class="movie-card-title">${movie.Title}</h3>
        <span class="movie-card-year">${movie.Year || 'N/A'}</span>
        <p class="movie-card-plot">${plot}</p>
        <div class="movie-card-actions">
          <a href="Movie.html?id=${movie.imdbID}" class="btn btn-primary">En savoir plus</a>
        </div>
      </div>
    </article>
  `;
}

async function loadTrendingMovies() {
  const moviesToLoad = TRENDING_MOVIES.slice(currentIndex, currentIndex + MOVIES_PER_LOAD);
  
  if (moviesToLoad.length === 0) {
    loadMoreBtn.style.display = 'none';
    return;
  }
  
  if (currentIndex === 0) {
    loadingSpinner.style.display = 'flex';
  } else {
    loadMoreBtn.disabled = true;
    loadMoreBtn.innerHTML = '<span>Chargement...</span>';
  }
  
  try {
    const promises = moviesToLoad.map(title => getMovieByTitle(title));
    const results = await Promise.all(promises);
    
    const movies = results
      .filter(result => result.success && result.movie)
      .map(result => result.movie);
    
    loadingSpinner.style.display = 'none';
    
    movies.forEach(movie => {
      moviesGrid.insertAdjacentHTML('beforeend', createMovieCard(movie));
    });
    
    currentIndex += MOVIES_PER_LOAD;
    
    if (currentIndex < TRENDING_MOVIES.length) {
      loadMoreBtn.style.display = 'flex';
      loadMoreBtn.disabled = false;
      loadMoreBtn.innerHTML = '<span>Charger plus de films</span>';
    } else {
      loadMoreBtn.style.display = 'none';
    }
    
  } catch (error) {
    console.error('Erreur:', error);
    loadingSpinner.innerHTML = '<p style="color: red;">Erreur de chargement</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadTrendingMovies();
  loadMoreBtn.addEventListener('click', loadTrendingMovies);
});