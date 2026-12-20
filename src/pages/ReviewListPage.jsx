
import { Link } from 'react-router-dom'
import { useReviews } from '../hooks/useReviews'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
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
    <main className="review-list">
      <header className="review-list__header">
        <p className="review-list__eyebrow">
          A JOURNAL OF FILMS & MEMORIES
        </p>

        <h1 className="review-list__title">
          MY MOVIE ARCHIVE
        </h1>

        <p className="review-list__description">
          영화가 남긴 순간과 감정을 기록합니다. 나만의 시선으로 모아가는 영화 아카이브.
        </p>
      </header>

      <section className="review-list__collection">
        <div className="review-list__section-heading">
          <h2>FILM RECORDS</h2>
          <span>나의 영화 기록</span>
        </div>

        <ul className="review-list__grid">
          {entries.map(({ review, archive }) => (
            <li key={review.id}>
              <MovieCard
                review={review}
                archive={archive}
              />
            </li>
          ))}
        </ul>

        <div className="review-list__summary">
          <span>MY FILM COLLECTION</span>
          <span>총 {entries.length}편의 영화</span>
        </div>
      </section>
    </main>
  )
}

export default ReviewListPage
