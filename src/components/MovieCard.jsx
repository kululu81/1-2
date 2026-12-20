import { Link } from 'react-router-dom'
import StarRating from './StarRating'
import { getMoviePosterForReview } from '../data/movieArchive'
import './MovieArchive.css'

function MovieCard({ review, archive = null }) {
  const posterPath = getMoviePosterForReview(review, archive)

  return (
    <Link
      className="movie-card"
      to={`/reviews/${review.id}`}
      aria-label={`리뷰 상세보기: ${review.title}`}
    >
      <div className="movie-card__poster">
        {posterPath ? (
          <img src={posterPath} alt={`${review.title} 포스터`} loading="lazy" />
        ) : (
          <span>포스터 없음</span>
        )}
      </div>
      <div className="movie-card__content">
        <div className="movie-card__title-row">
          <h2 className="movie-card__title">{review.title}</h2>
          {archive?.movie.isLifeMovie && (
            <span className="movie-card__badge">인생영화</span>
          )}
        </div>
        <StarRating rating={review.rating} />
        <p className="movie-card__review">
          {review.content || '감상평이 없습니다.'}
        </p>
        <span className="movie-card__link-label">리뷰 보기</span>
      </div>
    </Link>
  )
}

export default MovieCard
