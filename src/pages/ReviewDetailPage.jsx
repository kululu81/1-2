
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useReviewDetail } from '../hooks/useReviewDetail'
import { deleteReview } from '../lib/reviewsApi'
import Button from '../components/Button'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import StarRating from '../components/StarRating'
import {
  getLocalArchiveReview,
  getMovieArchiveForReview,
  getMoviePosterForReview,
} from '../data/movieArchive'
import '../components/MovieArchive.css'

function ReviewDetailPage() {
  const { id } = useParams()

  if (id?.startsWith('archive:')) {
    return <LocalArchiveDetailPage movieId={id.slice('archive:'.length)} />
  }

  return <SupabaseReviewDetailPage id={id} />
}

function MovieArchiveLayout({
  review,
  archive,
  posterPath,
  children,
}) {
  return (
    <article className="review-detail">
      <header className="review-detail__header">
        <p className="review-detail__eyebrow">
          MY MOVIE ARCHIVE <span>·</span> FILM RECORD
        </p>
        <h1 className="review-detail__title">{review.title}</h1>
        <p className="review-detail__subtitle">
          A PERSONAL RECORD OF CINEMA
        </p>
      </header>

      <section className="review-detail__hero">
        {posterPath ? (
          <img
            className="review-detail__poster"
            src={posterPath}
            alt={`${review.title} 포스터`}
          />
        ) : (
          <div className="review-detail__poster-placeholder">
            NO POSTER
          </div>
        )}

        <div className="review-detail__metadata">
          <p className="review-detail__section-label">FILM INFORMATION</p>

          {archive?.movie.isLifeMovie && (
            <span className="review-detail__badge">LIFE MOVIE</span>
          )}

          <div className="review-detail__rating">
            <StarRating rating={review.rating} />
          </div>

          <dl className="review-detail__info">
            <div>
              <dt>GENRE</dt>
              <dd>{review.genre || '미지정'}</dd>
            </div>
            <div>
              <dt>WATCHED DATE</dt>
              <dd>{review.watched_at || '미지정'}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="review-detail__note">
        <p className="review-detail__section-label">MY FILM NOTE</p>
        <p className="review-detail__content">{review.content}</p>
      </section>

      {archive?.movieReview?.longReview && (
        <section className="review-detail__long-review">
          <p className="review-detail__section-label">
            ADDITIONAL REVIEW
          </p>
          <h2>영화에 대한 조금 더 깊은 기록</h2>
          <p className="review-detail__content">
            {archive.movieReview.longReview}
          </p>
        </section>
      )}

      {children}
    </article>
  )
}

function LocalArchiveDetailPage({ movieId }) {
  const entry = getLocalArchiveReview(movieId)

  if (!entry) {
    return (
      <EmptyState message="리뷰를 찾을 수 없습니다.">
        <Link to="/reviews">목록으로 돌아가기</Link>
      </EmptyState>
    )
  }

  const { review, archive } = entry
  const posterPath = getMoviePosterForReview(review, archive)

  return (
    <MovieArchiveLayout
      review={review}
      archive={archive}
      posterPath={posterPath}
    >
      <div className="review-detail__actions">
        <Link className="review-detail__back" to="/reviews">
          목록으로 돌아가기
        </Link>
      </div>
    </MovieArchiveLayout>
  )
}

function SupabaseReviewDetailPage({ id }) {
  const navigate = useNavigate()
  const { review, loading, error, refetch } = useReviewDetail(id)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={refetch} />

  if (!review) {
    return (
      <EmptyState message="리뷰를 찾을 수 없습니다.">
        <Link to="/reviews">목록으로 돌아가기</Link>
      </EmptyState>
    )
  }

  const archive = getMovieArchiveForReview(review.id)
  const posterPath = getMoviePosterForReview(review, archive)

  async function handleDelete() {
    setDeleting(true)
    setDeleteError(null)

    try {
      await deleteReview(id)
      navigate('/reviews')
    } catch (err) {
      setDeleteError(err.message)
      setDeleting(false)
    }
  }

  return (
    <MovieArchiveLayout
      review={review}
      archive={archive}
      posterPath={posterPath}
    >
      {deleteError && (
        <p className="review-detail__error" role="alert">
          {deleteError}
        </p>
      )}

      <div className="review-detail__actions">
        <Link
          className="review-detail__back"
          to="/reviews"
        >
          목록으로 돌아가기
        </Link>

        <div className="review-detail__action-buttons">
          <Link
            className="review-detail__edit"
            to={`/reviews/${review.id}/edit`}
          >
            수정
          </Link>

          {confirming ? (
            <>
              <span className="review-detail__confirm-text">
                정말 삭제할까요?
              </span>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? '삭제 중...' : '삭제 확인'}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setConfirming(false)}
                disabled={deleting}
              >
                취소
              </Button>
            </>
          ) : (
            <Button
              variant="danger"
              onClick={() => setConfirming(true)}
            >
              삭제
            </Button>
          )}
        </div>
      </div>
    </MovieArchiveLayout>
  )
}

export default ReviewDetailPage
