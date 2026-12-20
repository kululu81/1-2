import { useParams } from 'react-router-dom'

function ReviewEditPage() {
  const { id } = useParams()

  return (
    <div>
      <h1>리뷰 수정</h1>
      <p>리뷰 ID: {id}</p>
    </div>
  )
}

export default ReviewEditPage