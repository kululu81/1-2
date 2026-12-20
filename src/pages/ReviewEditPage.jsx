import { Link, useNavigate, useParams } from 'react-router-dom'
import { useReviewDetail } from '../hooks/useReviewDetail'
import { updateReview } from '../lib/reviewsApi'
import ReviewForm from '../components/ReviewForm'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import PageHeading from '../components/PageHeading'

function ReviewEditPage() {
  const { id } = useParams()

  if (id?.startsWith('archive:')) {
    return (
      <EmptyState message="로컬 아카이브 영화는 수정할 수 없습니다.">
        <Link to={`/reviews/${id}`}>상세로 돌아가기</Link>
      </EmptyState>
    )
  }

  return <SupabaseReviewEditPage id={id} />
}

function SupabaseReviewEditPage({ id }) {
  const navigate = useNavigate()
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

  async function handleUpdate(values) {
    await updateReview(id, values)
    navigate(`/reviews/${id}`)
  }

  return (
    <div>
      <PageHeading title="리뷰 수정" />
      <ReviewForm
        initialValues={{
          title: review.title,
          rating: String(review.rating),
          content: review.content,
          genre: review.genre ?? '',
          watched_at: review.watched_at ?? '',
        }}
        submitLabel="수정"
        onSubmit={handleUpdate}
      />
    </div>
  )
}

export default ReviewEditPage