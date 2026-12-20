import { useParams } from 'react-router-dom'

function ReviewDetailPage() {
  const { id } = useParams()

  return (
    <div>
      <h1>리뷰 상세</h1>
      <p>리뷰 ID: {id}</p>
    </div>
  )
}

export default ReviewDetailPage