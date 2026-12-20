import { supabase } from './supabase'

export async function createReview(values) {
  const { data, error } = await supabase
    .from('reviews')
    .insert(values)
    .select()
    .single()

  if (error) {
    throw new Error('저장에 실패했습니다. 다시 시도하세요.')
  }

  return data
}

export async function updateReview(id, values) {
  const { data, error } = await supabase
    .from('reviews')
    .update(values)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error('수정에 실패했습니다. 다시 시도하세요.')
  }

  return data
}

export async function deleteReview(id) {
  const { data, error } = await supabase
    .from('reviews')
    .delete()
    .eq('id', id)
    .select()

  // 권한 때문에 아무 행도 지워지지 않은 경우도 실패로 처리한다
  if (error || !data || data.length === 0) {
    throw new Error('삭제에 실패했습니다. 다시 시도하세요.')
  }
}