import { Link } from 'react-router-dom'
import { useReviews } from '../hooks/useReviews'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import PageHeading from '../components/PageHeading'
import MovieCard from '../components/MovieCard'
import {
  getLocalArchiveReviews,
  getMovieArchiveForReview,
} from '../data/movieArchive'
import '../components/MovieArchive.css'

function ReviewListPage() {
  const { reviews, loading, error, refetch } = useReviews()
  const entries = [
    ...reviews.map((review) => ({
      review,
      archive: getMovieArchiveForReview(review.id),
    })),
    ...getLocalArchiveReviews(reviews),
  ]

  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={refetch} />
  if (entries.length === 0) {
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
        {entries.map(({ review, archive }) => (
          <li key={review.id}>
            <MovieCard review={review} archive={archive} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ReviewListPage