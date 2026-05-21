import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
// 하단 화면(UI)과 애니메이션을 담당할 새로운 컴포넌트를 바로 밑에 정의합니다.
import DashboardHomeClient from './DashboardHomeClient'

export default async function DashboardPage() {
  const cookieStore = await cookies()

  // 🔒 보안 관문: 로그인 및 유저 검증 로직 (절대 유지)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 로그인 검증이 완벽히 끝나면, 로그인된 유저 정보(이메일 등)를 들고 애니메이션 홈 화면으로 진입합니다.
  return <DashboardHomeClient userEmail={user.email} />
}