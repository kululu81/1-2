import { Link, useParams } from 'react-router-dom'
import { useReviewDetail } from '../hooks/useReviewDetail'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'

function ReviewDetailPage() {
  const { id } = useParams()
  const { review, loading, error, refetch } = useReviewDetail(id)

  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={refetch} />
  if (!review) {
    return (
      <EmptyState message="리뷰를 찾을 수 없습니다.">
        <Link to="/reviews">목록으로 돌아가기</Link>
      </EmptyState>
    )
  }

  return (
    <div>
      <h1>{review.title}</h1>
      <p>★ {review.rating} / 5</p>
      <p>
        장르: {review.genre ?? '미지정'} · 본 날짜:{' '}
        {review.watched_at ?? '미지정'}
      </p>
      <p style={{ whiteSpace: 'pre-wrap' }}>{review.content}</p>
      <div style={{ display: 'flex', gap: '16px' }}>
        <Link to={`/reviews/${review.id}/edit`}>수정</Link>
        <Link to="/reviews">목록으로</Link>
      </div>
    </div>
  )
}

export default ReviewDetailPage