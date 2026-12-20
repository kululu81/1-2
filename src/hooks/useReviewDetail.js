import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useReviewDetail(id) {
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const refetch = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  useEffect(() => {
    let ignore = false

    async function load() {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (ignore) return

      if (error) {
        setError(error.message)
      } else {
        setReview(data)
      }
      setLoading(false)
    }

    load()

    return () => {
      ignore = true
    }
  }, [id, reloadKey])

  return { review, loading, error, refetch }
}