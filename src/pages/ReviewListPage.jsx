import { Link } from 'react-router-dom'
import { useReviews } from '../hooks/useReviews'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import PageHeading from '../components/PageHeading'

function ReviewListPage() {
  const { reviews, loading, error, refetch } = useReviews()

  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={refetch} />
  if (reviews.length === 0) {
    return (
      <EmptyState message="아직 작성한 리뷰가 없습니다.">
        <Link to="/reviews/new">첫 리뷰 작성하기</Link>
      </EmptyState>
    )
  }

  return (
    <div>
      <PageHeading title="리뷰 목록" />
      <ul>
        {reviews.map((review) => (
          <li key={review.id}>
            <Link to={`/reviews/${review.id}`}>{review.title}</Link> ★
            {review.rating}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ReviewListPage