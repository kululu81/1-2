import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useReviewDetail(id) {
  const [result, setResult] = useState({ id, review: null, error: null })
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  const refetch = useCallback(() => {
    setLoading(true)
    setResult((current) => ({ ...current, error: null }))
    setReloadKey((key) => key + 1)
  }, [])

  useEffect(() => {
    let ignore = false

    async function load() {
      setLoading(true)
      setResult((current) =>
        current.id === id ? current : { id, review: null, error: null },
      )

      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .eq('id', id)
          .maybeSingle()

        if (ignore) return

        if (error) {
          setResult((current) => ({
            id,
            review: current.id === id ? current.review : null,
            error: error.message,
          }))
        } else {
          setResult({ id, review: data, error: null })
        }
      } catch (exception) {
        if (ignore) return
        setResult((current) => ({
          id,
          review: current.id === id ? current.review : null,
          error: exception instanceof Error ? exception.message : String(exception),
        }))
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [id, reloadKey])

  const hasCurrentResult = result.id === id

  return {
    review: hasCurrentResult ? result.review : null,
    loading: loading || !hasCurrentResult,
    error: hasCurrentResult ? result.error : null,
    refetch,
  }
}