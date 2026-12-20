
import { Link } from 'react-router-dom'
import { useReviews } from '../hooks/useReviews'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import MovieCard from '../components/MovieCard'
import movies from '../data/movies.json'
import {
  getLocalArchiveReviews,
  getMovieArchiveForReview,
} from '../data/movieArchive'
import '../components/MovieArchive.css'

const movieOrder = new Map(
  movies.map((movie, index) => [movie.id, index]),
)

function getWatchedDate(entry) {
  return (
    entry.review.watched_at ??
    entry.review.watchedAt ??
    entry.archive?.movie?.watched_at ??
    entry.archive?.movie?.watchedAt ??
    ''
  )
}

function getDateValue(entry) {
  const date = getWatchedDate(entry)
  const timestamp = date ? new Date(date).getTime() : 0

  return Number.isNaN(timestamp) ? 0 : timestamp
}

function ReviewListPage() {
  const { reviews, loading, error, refetch } = useReviews()

  const entries = [
    ...reviews.map((review) => ({
      review,
      archive: getMovieArchiveForReview(review.id),
    })),
    ...getLocalArchiveReviews(reviews),
  ]

  const sortedEntries = entries
    .map((entry, index) => ({
      ...entry,
      originalIndex: index,
    }))
    .sort((a, b) => {
      const aIsLifeMovie = a.archive?.movie?.isLifeMovie
      const bIsLifeMovie = b.archive?.movie?.isLifeMovie

      // 인생영화를 가장 먼저 배치
      if (aIsLifeMovie !== bIsLifeMovie) {
        return aIsLifeMovie ? -1 : 1
      }

      // 인생영화끼리는 movies.json 순서 유지
      if (aIsLifeMovie && bIsLifeMovie) {
        const aOrder = movieOrder.get(a.archive.movie.id) ?? Infinity
        const bOrder = movieOrder.get(b.archive.movie.id) ?? Infinity

        return aOrder - bOrder
      }

      // 나머지 영화는 날짜 최신순
      const dateDifference = getDateValue(b) - getDateValue(a)

      // 날짜가 같으면 기존 순서 유지
      return dateDifference || a.originalIndex - b.originalIndex
    })

  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={refetch} />

  if (sortedEntries.length === 0) {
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
          {sortedEntries.map(({ review, archive }) => (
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
          <span>총 {sortedEntries.length}편의 영화</span>
        </div>
      </section>
    </main>
  )
}

export default ReviewListPage
