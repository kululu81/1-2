import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 환경변수가 빠지면 배포 후에도 조용히 실패하기 쉬워서, 바로 알 수 있게 에러를 던진다
if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Supabase 환경변수가 없습니다. .env 파일의 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY를 확인하세요.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)