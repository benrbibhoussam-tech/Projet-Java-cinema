// Configuration
const API_KEY = '82727025';
const API_URL = 'https://www.omdbapi.com/';

// Variables
let page = 1;
let searchTerm = '';
let timer = null;

// Elements
const input = document.getElementById('searchInput');
const results = document.getElementById('searchResults');
const status = document.getElementById('searchStatus');
const hint = document.getElementById('searchHint');
const btnMore = document.getElementById('loadMoreBtn');

// Chercher les films
async function chercher(ajouter) {
    const terme = input.value.trim();
    
    if (terme.length < 3) {
        results.innerHTML = '';
        status.textContent = '';
        hint.style.display = 'block';
        btnMore.style.display = 'none';
        return;
    }
    
    if (terme !== searchTerm) {
        searchTerm = terme;
        page = 1;
        ajouter = false;
    }
    
    hint.style.display = 'none';
    
    if (!ajouter) {
        results.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>Recherche...</p></div>';
    }
    
    try {
        const reponse = await fetch(`${API_URL}?apikey=${API_KEY}&s=${searchTerm}&page=${page}`);
        const data = await reponse.json();
        
        if (data.Response === 'False') {
            results.innerHTML = '<div class="error-message"><h2>Aucun résultat</h2><p>Essayez un autre terme</p></div>';
            btnMore.style.display = 'none';
            status.textContent = '';
            return;
        }
        
        const html = data.Search.map(film => `
            <article class="movie-card">
                <div class="movie-card-poster">
                    ${film.Poster !== 'N/A' 
                        ? `<img src="${film.Poster}" alt="${film.Title}">` 
                        : '<div class="no-poster">🎬</div>'}
                </div>
                <div class="movie-card-content">
                    <h3 class="movie-card-title">${film.Title}</h3>
                    <span class="movie-card-year">${film.Year}</span>
                    <a href="movie.html?id=${film.imdbID}" class="btn btn-primary">En savoir plus</a>
                </div>
            </article>
        `).join('');
        
        if (ajouter) {
            results.insertAdjacentHTML('beforeend', html);
        } else {
            results.innerHTML = html;
        }
        
        const total = parseInt(data.totalResults);
        const affiche = results.querySelectorAll('.movie-card').length;
        
        status.textContent = affiche + ' sur ' + total + ' résultats';
        btnMore.style.display = affiche < total ? 'flex' : 'none';
        
    } catch (err) {
        results.innerHTML = '<div class="error-message"><h2>Erreur</h2><p>Problème de connexion</p></div>';
        btnMore.style.display = 'none';
    }
}

// Recherche avec délai
function rechercheDelai() {
    clearTimeout(timer);
    timer = setTimeout(function() {
        chercher(false);
    }, 400);
}

// Charger plus
function chargerPlus() {
    page++;
    chercher(true);
}

// Events
input.addEventListener('input', rechercheDelai);

input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(timer);
        chercher(false);
    }
});

btnMore.addEventListener('click', chargerPlus);

// Focus au chargement
input.focus();

// Vérifier URL
const params = new URLSearchParams(window.location.search);
const q = params.get('q');
if (q) {
    input.value = q;
    chercher(false);
}