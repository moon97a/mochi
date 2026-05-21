import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const type = searchParams.get('type') // 'signup' | 'recovery' 등

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )

    await supabase.auth.exchangeCodeForSession(code)

    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      // 이메일 인증으로 가입한 경우 → 회원가입 완료 페이지로
      if (type === 'signup' || type === 'email') {
        return NextResponse.redirect(`${origin}/auth/welcome`)
      }

      // 프로필/치아 확인 후 온보딩 여부 결정
      const { data: profile } = await supabase
        .from('profiles').select('id')
        .eq('user_id', user.id).eq('relationship', 'me').single()

      if (profile) {
        const { data: teeth } = await supabase
          .from('teeth').select('id')
          .eq('profile_id', profile.id).limit(1)

        if (!teeth || teeth.length === 0) {
          return NextResponse.redirect(`${origin}/onboarding`)
        }
      } else {
        return NextResponse.redirect(`${origin}/onboarding`)
      }
    }
  }

  return NextResponse.redirect(`${origin}/dashboard`)
}