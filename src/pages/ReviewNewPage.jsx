import { useNavigate } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm'
import { createReview } from '../lib/reviewsApi'

function ReviewNewPage() {
  const navigate = useNavigate()

  async function handleCreate(values) {
    const created = await createReview(values)
    navigate(`/reviews/${created.id}`)
  }

  return (
    <div>
      <h1>리뷰 작성</h1>
      <ReviewForm submitLabel="등록" onSubmit={handleCreate} />
    </div>
  )
}

export default ReviewNewPage