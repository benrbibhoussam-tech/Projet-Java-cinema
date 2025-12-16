import { getMovieById, formatDateFR, isValidPoster } from './Api.js';

const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const movieDetail = document.getElementById('movieDetail');

const moviePoster = document.getElementById('moviePoster');
const movieTitle = document.getElementById('movieTitle');
const movieYear = document.getElementById('movieYear');
const movieRuntime = document.getElementById('movieRuntime');
const movieRated = document.getElementById('movieRated');
const movieGenres = document.getElementById('movieGenres');
const moviePlot = document.getElementById('moviePlot');
const movieActors = document.getElementById('movieActors');
const movieDirector = document.getElementById('movieDirector');
const movieRatings = document.getElementById('movieRatings');
const movieDvd = document.getElementById('movieDvd');
const dvdDate = document.getElementById('dvdDate');

/**
@returns {string|null}
 */
function getMovieIdFromUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('id');
}

function showError() {
  loadingSpinner.style.display = 'none';
  errorMessage.style.display = 'block';
  movieDetail.style.display = 'none';
}

/**
@param {Object} movie
 */
function displayMovie(movie) {
  document.title = `${movie.Title} - CinéVillage`;
  
  if (isValidPoster(movie.Poster)) {
    moviePoster.src = movie.Poster;
    moviePoster.alt = `Affiche de ${movie.Title}`;
  } else {
    moviePoster.parentElement.innerHTML = `
      <div class="no-poster" style="aspect-ratio: 2/3; font-size: 5rem;">🎬</div>
    `;
  }
  
  movieTitle.textContent = movie.Title;
  movieYear.textContent = movie.Year || 'N/A';
  movieRuntime.textContent = movie.Runtime || 'N/A';
  movieRated.textContent = movie.Rated || 'N/A';
  
  if (movie.Genre && movie.Genre !== 'N/A') {
    const genres = movie.Genre.split(', ');
    movieGenres.innerHTML = genres
      .map(genre => `<span class="genre-tag">${genre}</span>`)
      .join('');
  } else {
    movieGenres.innerHTML = '<span class="genre-tag">Non spécifié</span>';
  }
  
  moviePlot.textContent = movie.Plot && movie.Plot !== 'N/A' 
    ? movie.Plot 
    : 'Synopsis non disponible pour ce film.';
  
  movieActors.textContent = movie.Actors && movie.Actors !== 'N/A'
    ? movie.Actors
    : 'Non spécifié';
  
  movieDirector.textContent = movie.Director && movie.Director !== 'N/A'
    ? movie.Director
    : 'Non spécifié';
  
  if (movie.Ratings && movie.Ratings.length > 0) {
    movieRatings.innerHTML = movie.Ratings.map(rating => {
      let sourceName = rating.Source;
      if (sourceName === 'Internet Movie Database') sourceName = 'IMDb';
      if (sourceName === 'Rotten Tomatoes') sourceName = 'Rotten ';
      if (sourceName === 'Metacritic') sourceName = 'Metacritic';
      
      return `
        <div class="rating-item">
          <div class="rating-source">${sourceName}</div>
          <div class="rating-value">${rating.Value}</div>
        </div>
      `;
    }).join('');
    movieRatings.style.display = 'flex';
  } else {
    movieRatings.style.display = 'none';
  }
  
  if (movie.DVD && movie.DVD !== 'N/A') {
    const formattedDate = formatDateFR(movie.DVD);
    if (formattedDate) {
      dvdDate.textContent = formattedDate;
      movieDvd.style.display = 'flex';
    } else {
      movieDvd.style.display = 'none';
    }
  } else {
    movieDvd.style.display = 'none';
  }
  
  loadingSpinner.style.display = 'none';
  errorMessage.style.display = 'none';
  movieDetail.style.display = 'block';
}

async function loadMovie() {
  const movieId = getMovieIdFromUrl();
  
  if (!movieId) {
    showError();
    return;
  }
  
  try {
    const result = await getMovieById(movieId);
    
    if (!result.success || !result.movie) {
      showError();
      return;
    }
    
    displayMovie(result.movie);
    
  } catch (error) {
    console.error('Erreur lors du chargement du film:', error);
    showError();
  }
}

document.addEventListener('DOMContentLoaded', loadMovie);