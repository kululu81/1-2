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

const titlePosters = new Map([
  ['Oppenheimer', '/images/oppenheimer.jpg'],
  ['오펜하이머', '/images/oppenheimer.jpg'],
  ['Interstellar', '/images/interstellar.jpg'],
  ['인터스텔라', '/images/interstellar.jpg'],
  ['Parasite', '/images/parasite.jpg'],
  ['기생충', '/images/parasite.jpg'],
  ['Inside Out 2', '/images/inside-out-2.jpg'],
  ['인사이드 아웃 2', '/images/inside-out-2.jpg'],
])

export function formatMovieMeta(movie) {
  const genreText = movie?.genre || '미분류'
  const watchedDate = movie?.watched_at ?? movie?.watchedAt ?? null
  const dateText =
    movie?.status === 'upcoming' || !watchedDate
      ? '개봉 예정'
      : `${watchedDate} (개봉일 기준)`

  return {
    genreText,
    watchedDate,
    dateText,
  }
}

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

export function getLocalArchiveReview(movieId) {
  const movie = watchedMovies.get(movieId)

  if (!movie) return null

  const movieReview = movieReviews[movieId] ?? null
  const { watchedDate } = formatMovieMeta(movie)

  return {
    review: {
      id: `archive:${movie.id}`,
      title: movie.title,
      rating: movieReview?.rating ?? null,
      content: movieReview?.shortReview ?? '',
      genre: movie.genre ?? null,
      watched_at: watchedDate,
    },
    archive: { movie, movieReview },
  }
}

export function getLocalArchiveReviews(reviews = []) {
  const linkedMovieIds = new Set(
    reviews
      .map((review) => movieIdByReviewUuid.get(review.id))
      .filter(Boolean),
  )

  return [...watchedMovies.keys()]
    .filter((movieId) => !linkedMovieIds.has(movieId))
    .map(getLocalArchiveReview)
    .filter(Boolean)
}

export function getMoviePosterForReview(review, archive = null) {
  const archivePoster = archive?.movie?.poster

  if (archivePoster) {
    return `/${archivePoster.replace(/^\/+/, '')}`
  }

  return titlePosters.get(review?.title) ?? null
}