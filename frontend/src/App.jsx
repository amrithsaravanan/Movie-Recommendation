import { useEffect, useState } from 'react';
import { getMovies, getRecommendations } from './services/api';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getMovies()
      .then((items) => setMovies(items.map((item) => item.title)))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoadingMovies(false));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selectedMovie) {
      setError('Please select a movie.');
      return;
    }
    setError('');
    setRecommendations([]);
    setLoadingRecommendations(true);
    try {
      const response = await getRecommendations(selectedMovie);
      setRecommendations(response.recommendations);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingRecommendations(false);
    }
  }

  const loading = loadingMovies || loadingRecommendations;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span>🎬</span><span>Movie Recommender</span></div>
        <div className="sidebar-copy">
          <p>Discover movies similar to your favourites using content-based filtering.</p>
          <div className="sidebar-divider" />
          <p className="muted">Powered by FastAPI and the TMDB dataset.</p>
        </div>
        <div className="sidebar-footer">Content-based recommendations</div>
      </aside>

      <main className="content">
        <header className="hero">
          <p className="eyebrow">YOUR NEXT WATCH</p>
          <h1>Find a movie you’ll love.</h1>
          <p className="subtitle">Choose a film and get ten thoughtful recommendations in seconds.</p>
        </header>

        <section className="search-card" aria-label="Movie search">
          <form onSubmit={handleSubmit}>
            <label htmlFor="movie">Choose a movie</label>
            <div className="search-row">
              <select id="movie" value={selectedMovie} onChange={(event) => setSelectedMovie(event.target.value)} disabled={loadingMovies}>
                <option value="">{loadingMovies ? 'Loading movies…' : 'Select a movie…'}</option>
                {movies.map((movie, index) => <option key={`${movie}-${index}`} value={movie}>{movie}</option>)}
              </select>
              <button type="submit" disabled={loading || loadingMovies}>{loadingRecommendations ? 'Finding…' : 'Recommend movies'}</button>
            </div>
          </form>
        </section>

        {error && <div className="message error" role="alert">{error}</div>}
        {!error && !loadingMovies && recommendations.length === 0 && <div className="empty-state"><span>✦</span><p>Your recommendations will appear here.</p></div>}
        {recommendations.length > 0 && <section className="results"><div className="results-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Recommended movies</h2></div><span>{recommendations.length} results</span></div><div className="movie-grid">{recommendations.map((movie) => <article className="movie-card" key={movie.movie_id}><img src={movie.poster} alt={`${movie.title} poster`} loading="lazy"/><h3>{movie.title}</h3></article>)}</div></section>}
      </main>
    </div>
  );
}
