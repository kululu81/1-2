import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useReviewDetail } from '../hooks/useReviewDetail'
import { deleteReview } from '../lib/reviewsApi'
import Button from '../components/Button'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import PageHeading from '../components/PageHeading'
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
    <div className="review-detail">
      <PageHeading title={review.title} />
      <p>
        <StarRating rating={review.rating} />
      </p>
      <p>장르: 미지정 · 본 날짜: 미지정</p>
      {posterPath && (
        <div className="review-detail__archive">
          <img
            className="review-detail__poster"
            src={posterPath}
            alt={`${review.title} 포스터`}
          />
          <div className="review-detail__metadata">
            {archive?.movie.isLifeMovie && (
              <span className="review-detail__badge">인생영화</span>
            )}
          </div>
        </div>
      )}
      <p style={{ whiteSpace: 'pre-wrap' }}>{review.content}</p>
      {archive.movieReview?.longReview && (
        <section className="review-detail__long-review">
          <h2>추가 감상</h2>
          <p style={{ whiteSpace: 'pre-wrap' }}>
            {archive.movieReview.longReview}
          </p>
        </section>
      )}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <Link to="/reviews">목록으로</Link>
      </div>
    </div>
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
    <div className="review-detail">
      <PageHeading title={review.title} />
      <p>
        <StarRating rating={review.rating} />
      </p>
      <p>
        장르: {review.genre ?? '미지정'} · 본 날짜:{' '}
        {review.watched_at ?? '미지정'}
      </p>
      {posterPath && (
        <div className="review-detail__archive">
          <img
            className="review-detail__poster"
            src={posterPath}
            alt={`${review.title} 포스터`}
          />
          <div className="review-detail__metadata">
            {archive?.movie.isLifeMovie && (
              <span className="review-detail__badge">인생영화</span>
            )}
          </div>
        </div>
      )}
      <p style={{ whiteSpace: 'pre-wrap' }}>{review.content}</p>
      {archive?.movieReview?.longReview && (
        <section className="review-detail__long-review">
          <h2>추가 감상</h2>
          <p style={{ whiteSpace: 'pre-wrap' }}>
            {archive.movieReview.longReview}
          </p>
        </section>
      )}

      {deleteError && (
        <p role="alert" style={{ color: 'crimson' }}>
          {deleteError}
        </p>
      )}

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <Link to={`/reviews/${review.id}/edit`}>수정</Link>
        <Link to="/reviews">목록으로</Link>

        {confirming ? (
          <>
            <span>정말 삭제할까요?</span>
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
          <Button variant="danger" onClick={() => setConfirming(true)}>
            삭제
          </Button>
        )}
      </div>
    </div>
  )
}

export default ReviewDetailPage