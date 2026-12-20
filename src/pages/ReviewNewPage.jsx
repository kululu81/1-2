
import { useNavigate } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm'
import { createReview } from '../lib/reviewsApi'
import PageHeading from '../components/PageHeading'

function ReviewNewPage() {
  const navigate = useNavigate()

  async function handleCreate(values) {
    const created = await createReview(values)
    navigate(`/reviews/${created.id}`)
  }

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '480px',
        margin: '0 auto',
        padding: '0 16px',
        boxSizing: 'border-box',
      }}
    >
      <PageHeading title="리뷰 작성" />
      <ReviewForm submitLabel="등록" onSubmit={handleCreate} />
    </div>
  )
}

export default ReviewNewPage
