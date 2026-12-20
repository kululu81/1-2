import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  // 값이 바뀌면 useEffect가 다시 실행되어 데이터를 다시 불러온다
  const [reloadKey, setReloadKey] = useState(0)

  const refetch = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .order('created_at', { ascending: false })

        // 컴포넌트가 사라졌거나 더 최신 요청이 시작됐다면 결과를 버린다
        if (ignore) return

        if (error) {
          setError(error.message)
        } else {
          setReviews(data)
        }
      } catch (exception) {
        if (ignore) return
        setError(exception instanceof Error ? exception.message : String(exception))
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [reloadKey])

  return { reviews, loading, error, refetch }
}