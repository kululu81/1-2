import { Link } from 'react-router-dom'
import { useReviews } from '../hooks/useReviews'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import PageHeading from '../components/PageHeading'
import MovieCard from '../components/MovieCard'
import { getMovieArchiveForReview } from '../data/movieArchive'
import '../components/MovieArchive.css'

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
    <div className="review-list">
      <PageHeading title="리뷰 목록" />
      <ul className="review-list__grid">
        {reviews.map((review) => (
          <li key={review.id}>
            <MovieCard
              review={review}
              archive={getMovieArchiveForReview(review.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ReviewListPage