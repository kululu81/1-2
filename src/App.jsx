import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function App() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchReviews() {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setReviews(data)
      }
      setLoading(false)
    }

    fetchReviews()
  }, [])

  if (loading) return <p>불러오는 중...</p>
  if (error) return <p>요청에 실패했습니다: {error}</p>
  if (reviews.length === 0) return <p>표시할 데이터가 없습니다.</p>

  return (
    <div>
      <h1>연결 테스트</h1>
      <ul>
        {reviews.map((review) => (
          <li key={review.id}>
            {review.title} ★{review.rating}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App