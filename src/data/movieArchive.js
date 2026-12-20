import movies from './movies.json'
import movieReviews from './movie-reviews.json'
import movieUuidMap from './movie-uuid-map.json'

// Map each watched movie ID to its approved Supabase review UUID.
const movieIdByReviewUuid = new Map(
  Object.entries(movieUuidMap).map(([movieId, reviewUuid]) => [
    reviewUuid,
    movieId,
  ]),
)

const watchedMovies = new Map(
  movies
    .filter((movie) => movie.status === 'watched')
    .map((movie) => [movie.id, movie]),
)

export function getMovieArchiveForReview(reviewUuid) {
  if (typeof reviewUuid !== 'string') return null

  const movieId = movieIdByReviewUuid.get(reviewUuid)
  if (!movieId) return null

  const movie = watchedMovies.get(movieId)

  if (!movie) return null

  return {
    movie,
    movieReview: movieReviews[movieId] ?? null,
  }
}
