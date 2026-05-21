'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

type Mode = 'login' | 'signup' | 'verify'

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const handleEmailLogin = async () => {
    if (!email || !password) { setError('이메일과 비밀번호를 입력해주세요.'); return }
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('이메일 또는 비밀번호가 올바르지 않아요.')
    } else {
      router.push('/dashboard')
    }
    setLoading(false)
  }

  const handleSignup = async () => {
    if (!email || !password) { setError('이메일과 비밀번호를 입력해주세요.'); return }
    if (password !== passwordConfirm) { setError('비밀번호가 일치하지 않아요.'); return }
    if (password.length < 6) { setError('비밀번호는 6자 이상이어야 해요.'); return }
    setLoading(true); setError('')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
    })
    if (error) {
      setError('회원가입에 실패했어요. 다시 시도해주세요.')
    } else if (data?.user?.identities?.length === 0) {
      setError('이미 가입된 이메일이에요. 로그인해주세요.')
    } else {
      setMode('verify')
      setMessage(`${email} 로 인증 메일을 보냈어요.\n스팸함도 확인해주세요!`)
    }
    setLoading(false)
  }

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  // 인증 메일 발송 완료 화면
  if (mode === 'verify') {
    return (
      <main style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#F9FAFB',
      }}>
        <div style={{
          width: '100%', maxWidth: 420,
          backgroundColor: 'white', borderRadius: 20,
          padding: '48px 36px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)',
          textAlign: 'center',
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            backgroundColor: '#F3F4F6',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: 24,
          }}>
            ✉️
          </div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: '900', color: '#111', marginBottom: 12 }}>
            인증 메일을 보냈어요!
          </h2>
          <p style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.8, marginBottom: 8, whiteSpace: 'pre-line' }}>
            {message}
          </p>
          <p style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 32 }}>
            메일의 링크를 클릭하면 회원가입이 완료돼요
          </p>
          <button
            onClick={() => { setMode('login'); setMessage('') }}
            style={{
              width: '100%', padding: '13px',
              backgroundColor: '#111', color: 'white',
              border: 'none', borderRadius: 10,
              fontSize: 15, fontWeight: 'bold', cursor: 'pointer',
            }}
          >
            로그인 화면으로
          </button>
          <p style={{ marginTop: 16, fontSize: 12, color: '#9CA3AF' }}>
            메일이 안 보이면 스팸함을 확인해주세요
          </p>
        </div>
      </main>
    )
  }

  return (
    <main style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#F9FAFB',
    }}>
      <div style={{
        width: '100%', maxWidth: 420,
        backgroundColor: 'white', borderRadius: 20,
        padding: '48px 36px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)',
      }}>
        {/* 로고 */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#111', letterSpacing: '-1px' }}>
            {mode === 'login' ? '로그인' : '회원가입'}
          </h1>
          <p style={{ color: '#9CA3AF', fontSize: 13, marginTop: 6 }}>
            {mode === 'login' ? 'MOCHI에 오신 걸 환영해요' : '치아 관리를 시작해볼까요?'}
          </p>
        </div>

        {/* 입력 필드 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 8 }}>
          <input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && mode === 'login' && handleEmailLogin()}
            style={{
              padding: '13px 16px', borderRadius: 10,
              border: '1px solid #E5E7EB', fontSize: 14,
              outline: 'none', transition: 'border-color 0.2s',
            }}
            onFocus={e => e.currentTarget.style.borderColor = '#111'}
            onBlur={e => e.currentTarget.style.borderColor = '#E5E7EB'}
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && mode === 'login' && handleEmailLogin()}
            style={{
              padding: '13px 16px', borderRadius: 10,
              border: '1px solid #E5E7EB', fontSize: 14,
              outline: 'none', transition: 'border-color 0.2s',
            }}
            onFocus={e => e.currentTarget.style.borderColor = '#111'}
            onBlur={e => e.currentTarget.style.borderColor = '#E5E7EB'}
          />
          {mode === 'signup' && (
            <input
              type="password"
              placeholder="비밀번호 확인"
              value={passwordConfirm}
              onChange={e => setPasswordConfirm(e.target.value)}
              style={{
                padding: '13px 16px', borderRadius: 10,
                border: '1px solid #E5E7EB', fontSize: 14,
                outline: 'none', transition: 'border-color 0.2s',
              }}
              onFocus={e => e.currentTarget.style.borderColor = '#111'}
              onBlur={e => e.currentTarget.style.borderColor = '#E5E7EB'}
            />
          )}
        </div>

        {/* 에러 메시지 */}
        {error && (
          <p style={{ color: '#EF4444', fontSize: 13, marginBottom: 12 }}>
            {error}
          </p>
        )}

        {/* 메인 버튼 */}
        <button
          onClick={mode === 'login' ? handleEmailLogin : handleSignup}
          disabled={loading}
          style={{
            width: '100%', padding: '13px',
            backgroundColor: loading ? '#9CA3AF' : '#111',
            color: 'white', border: 'none', borderRadius: 10,
            fontSize: 15, fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            marginTop: 8, marginBottom: 20,
          }}
        >
          {loading ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입'}
        </button>

        {/* 구분선 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1, height: 1, backgroundColor: '#E5E7EB' }} />
          <span style={{ color: '#9CA3AF', fontSize: 12 }}>또는</span>
          <div style={{ flex: 1, height: 1, backgroundColor: '#E5E7EB' }} />
        </div>

        {/* Google 로그인 */}
        <button
          onClick={handleGoogleLogin}
          style={{
            width: '100%', padding: '13px',
            backgroundColor: 'white', color: '#111',
            border: '1px solid #E5E7EB', borderRadius: 10,
            fontSize: 14, fontWeight: '600',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            marginBottom: 28,
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F9FAFB'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
        >
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.3 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.2 0-9.6-3.3-11.2-8l-6.5 5C9.8 39.7 16.4 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.8l6.2 5.2C41 35.6 44 30.3 44 24c0-1.3-.1-2.7-.4-4z" />
          </svg>
          Google로 계속하기
        </button>

        {/* 하단 모드 전환 */}
        <p style={{ textAlign: 'center', fontSize: 14, color: '#6B7280' }}>
          {mode === 'login' ? (
            <>
              아직 계정이 없으신가요?{' '}
              <button
                onClick={() => { setMode('signup'); setError('') }}
                style={{
                  background: 'none', border: 'none',
                  color: '#111', fontWeight: 'bold',
                  fontSize: 14, cursor: 'pointer',
                  textDecoration: 'underline', padding: 0,
                }}
              >
                회원가입
              </button>
            </>
          ) : (
            <>
              이미 계정이 있으신가요?{' '}
              <button
                onClick={() => { setMode('login'); setError('') }}
                style={{
                  background: 'none', border: 'none',
                  color: '#111', fontWeight: 'bold',
                  fontSize: 14, cursor: 'pointer',
                  textDecoration: 'underline', padding: 0,
                }}
              >
                로그인
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  )
}